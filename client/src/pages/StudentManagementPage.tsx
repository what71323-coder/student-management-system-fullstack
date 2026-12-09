import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { studentService } from "../services/studentService";
import type { StudentData } from "../services/studentService";
import type { Student } from "../types/api";
import StudentImageManager from "../components/StudentImageManager";
import { useSocket } from "../context/SocketContext";

function getErrorMessage(error: unknown) {
    const err = error as {
        response?: {
            data?: {
                message?: string;
            };
        };
    };

    return err.response?.data?.message ||
        "Something went wrong. Please try again.";
}

const emptyForm: StudentData = {
    name: "",
    email: "",
    course: "",
    enrollmentYear: new Date().getFullYear()
};

export default function StudentManagementPage() {
    const { socket, connected } = useSocket();
    const [students, setStudents] = useState<Student[]>([]);
    const [form, setForm] = useState<StudentData>(emptyForm);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [course, setCourse] = useState("");
    const [enrollmentYear, setEnrollmentYear] = useState("");

    const [sortBy, setSortBy] = useState<
        "name" | "email" | "course" | "enrollmentYear"
    >("name");

    const [order, setOrder] = useState<"asc" | "desc">("asc");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const loadStudents = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await studentService.getAll({
                search: search || undefined,
                course: course || undefined,
                enrollmentYear: enrollmentYear
                    ? Number(enrollmentYear)
                    : undefined,
                sortBy,
                order,
                page,
                limit: 10
            });

            setStudents(result.data);
            setTotalPages(result.pagination.totalPages);
            setTotalRecords(result.pagination.totalRecords);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }, [search, course, enrollmentYear, sortBy, order, page]);

    useEffect(() => {
        void loadStudents();
    }, [loadStudents]);

    useEffect(() => {
        if (!socket) return;

        const refreshStudents = () => {
            void loadStudents();
        };

        socket.on("student:created", refreshStudents);
        socket.on("student:updated", refreshStudents);
        socket.on("student:deleted", refreshStudents);

        return () => {
            socket.off("student:created", refreshStudents);
            socket.off("student:updated", refreshStudents);
            socket.off("student:deleted", refreshStudents);
        };
    }, [socket, loadStudents]);

    function updateField(field: keyof StudentData, value: string) {
        setForm(current => ({
            ...current,
            [field]: field === "enrollmentYear"
                ? Number(value)
                : value
        }));
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (submitting) return;

        setSubmitting(true);
        setError("");
        setNotice("");

        try {
            if (editingId) {
                await studentService.update(editingId, form);
                setNotice("Student updated successfully.");
            } else {
                await studentService.create(form);
                setNotice("Student added successfully.");
                setPage(1);
            }

            setForm(emptyForm);
            setEditingId(null);
            await loadStudents();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    }

    function startEdit(student: Student) {
        setEditingId(student._id);

        setForm({
            name: student.name,
            email: student.email,
            course: student.course,
            enrollmentYear: student.enrollmentYear
        });

        setNotice("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    async function deleteStudent(id: string) {
        if (!window.confirm("Are you sure you want to delete this student?")) {
            return;
        }

        setError("");
        setNotice("");

        try {
            await studentService.remove(id);
            setNotice("Student deleted successfully.");

            if (students.length === 1 && page > 1) {
                setPage(current => current - 1);
            } else {
                await loadStudents();
            }
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    function cancelEdit() {
        setEditingId(null);
        setForm(emptyForm);
        setError("");
        setNotice("");
    }

    function updateStudentImage(id: string, imageUrl: string) {
        setStudents(current =>
            current.map(student =>
                student._id === id
                    ? { ...student, profileImage: imageUrl }
                    : student
            )
        );
    }

    return (
        <main className="student-page">
            <header className="student-heading">
                <div>
                    <h1>Student Management</h1>
                    <p>Manage student records and profile images</p>
                    <span className={connected ? "socket-online" : "socket-offline"}>{connected ? "Live updates connected" : "Live updates disconnected"}</span>
                </div>
            </header>

            {error && (
                <p className="student-error" role="alert">{error}</p>
            )}

            {notice && (
                <p className="student-success">{notice}</p>
            )}

            <section className="student-panel">
                <h2>{editingId ? "Edit Student" : "Add New Student"}</h2>

                <form className="student-form" onSubmit={handleSubmit}>
                    <label>
                        Full Name
                        <input
                            value={form.name}
                            onChange={e => updateField("name", e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Email
                        <input
                            type="email"
                            value={form.email}
                            onChange={e => updateField("email", e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Course
                        <input
                            value={form.course}
                            onChange={e => updateField("course", e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Enrollment Year
                        <input
                            type="number"
                            min="1900"
                            max="2100"
                            value={form.enrollmentYear}
                            onChange={e =>
                                updateField("enrollmentYear", e.target.value)
                            }
                            required
                        />
                    </label>

                    <div className="student-form-actions">
                        <button type="submit" disabled={submitting}>
                            {submitting
                                ? "Please wait..."
                                : editingId
                                    ? "Update Student"
                                    : "Add Student"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="secondary-button"
                                onClick={cancelEdit}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="student-panel">
                <h2>Student Records ({totalRecords})</h2>

                <div className="student-filters">
                    <input
                        placeholder="Search name, email or course..."
                        value={search}
                        onChange={e => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />

                    <input
                        placeholder="Filter by course"
                        value={course}
                        onChange={e => {
                            setCourse(e.target.value);
                            setPage(1);
                        }}
                    />

                    <input
                        type="number"
                        placeholder="Enrollment year"
                        value={enrollmentYear}
                        onChange={e => {
                            setEnrollmentYear(e.target.value);
                            setPage(1);
                        }}
                    />

                    <select
                        value={sortBy}
                        onChange={e =>
                            setSortBy(e.target.value as typeof sortBy)
                        }
                    >
                        <option value="name">Sort: Name</option>
                        <option value="email">Sort: Email</option>
                        <option value="course">Sort: Course</option>
                        <option value="enrollmentYear">Sort: Year</option>
                    </select>

                    <select
                        value={order}
                        onChange={e =>
                            setOrder(e.target.value as typeof order)
                        }
                    >
                        <option value="asc">Ascending</option>
                        <option value="desc">Descending</option>
                    </select>
                </div>

                {loading ? (
                    <p>Loading students...</p>
                ) : students.length === 0 ? (
                    <p className="student-empty">No students found.</p>
                ) : (
                    <div className="student-table-wrap">
                        <table className="student-table">
                            <thead>
                                <tr>
                                    <th>Profile</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Course</th>
                                    <th>Year</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {students.map(student => (
                                    <tr key={student._id}>
                                        <td>
                                            <StudentImageManager
                                                studentId={student._id}
                                                studentName={student.name}
                                                profileImage={student.profileImage}
                                                onUpdated={url =>
                                                    updateStudentImage(
                                                        student._id,
                                                        url
                                                    )
                                                }
                                            />
                                        </td>

                                        <td>{student.name}</td>
                                        <td>{student.email}</td>
                                        <td>{student.course}</td>
                                        <td>{student.enrollmentYear}</td>

                                        <td className="student-actions">
                                            <button
                                                type="button"
                                                onClick={() => startEdit(student)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-button"
                                                onClick={() =>
                                                    void deleteStudent(student._id)
                                                }
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="pagination">
                    <button
                        type="button"
                        disabled={page <= 1 || loading}
                        onClick={() => setPage(current => current - 1)}
                    >
                        Previous
                    </button>

                    <span>
                        Page {page} of {Math.max(totalPages, 1)}
                    </span>

                    <button
                        type="button"
                        disabled={page >= totalPages || loading}
                        onClick={() => setPage(current => current + 1)}
                    >
                        Next
                    </button>
                </div>
            </section>
        </main>
    );
}

