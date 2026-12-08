import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { studentService } from "../services/studentService";

interface StudentImageManagerProps {
    studentId: string;
    profileImage?: string;
    studentName: string;
    onUpdated: (imageUrl: string) => void;
}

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

export default function StudentImageManager({
    studentId,
    profileImage,
    studentName,
    onUpdated
}: StudentImageManagerProps) {
    const [preview, setPreview] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!preview) return;

        return () => {
            URL.revokeObjectURL(preview);
        };
    }, [preview]);

    async function handleUpload(file: File) {
        setError("");
        setLoading(true);
        setProgress(0);

        const previewUrl = URL.createObjectURL(file);
        setPreview(previewUrl);

        try {
            const result = await studentService.uploadProfileImage(
                studentId,
                file,
                setProgress
            );

            onUpdated(result.url);
            setPreview(null);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WEBP images are allowed.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must not exceed 5 MB.");
            return;
        }

        void handleUpload(file);
    }

    async function handleDelete() {
        if (!window.confirm("Remove this student's profile image?")) {
            return;
        }

        setError("");
        setLoading(true);

        try {
            await studentService.deleteProfileImage(studentId);
            onUpdated("");
            setPreview(null);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    }

    const displayedImage = preview || profileImage;

    return (
        <div className="student-image-manager">
            {displayedImage ? (
                <img
                    src={displayedImage}
                    alt={`${studentName} profile`}
                    className="student-profile-image"
                />
            ) : (
                <div className="student-profile-placeholder">
                    {studentName.charAt(0).toUpperCase()}
                </div>
            )}

            <div className="student-image-controls">
                <label className="image-upload-label">
                    {loading
                        ? "Uploading..."
                        : profileImage
                            ? "Replace Image"
                            : "Upload Image"}

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        disabled={loading}
                        hidden
                    />
                </label>

                {profileImage && (
                    <button
                        type="button"
                        className="delete-button"
                        onClick={() => void handleDelete()}
                        disabled={loading}
                    >
                        Remove
                    </button>
                )}
            </div>

            {loading && (
                <div className="image-progress">
                    <progress value={progress} max="100" />
                    <span>{progress}%</span>
                </div>
            )}

            {error && (
                <p className="image-error" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
