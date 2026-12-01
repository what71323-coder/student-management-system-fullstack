
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "Student Management REST API",
            version: "1.0.0",
            description: "Student Management API with JWT Authentication, CRUD, Search, Filtering, Sorting and Pagination."
        },

        servers: [
            {
                url: "http://localhost:5000",
                description: "Local Development Server"
            }
        ],

        components: {
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            },

            schemas: {
                Student: {
                    type: "object",
                    properties: {
                        _id: { type: "string" },
                        name: { type: "string", example: "Raj Singh" },
                        email: { type: "string", example: "raj@gmail.com" },
                        course: { type: "string", example: "BCA" },
                        enrollmentYear: { type: "integer", example: 2025 }
                    }
                },

                StudentInput: {
                    type: "object",
                    required: ["name", "email", "course", "enrollmentYear"],
                    properties: {
                        name: { type: "string", example: "Raj Singh" },
                        email: { type: "string", example: "raj@gmail.com" },
                        course: { type: "string", example: "BCA" },
                        enrollmentYear: { type: "integer", example: 2025 }
                    }
                }
            }
        },

        security: [
            {
                BearerAuth: []
            }
        ],

        tags: [
            { name: "Students", description: "Student management operations" }
        ],

        paths: {
            "/api/students": {
                get: {
                    tags: ["Students"],
                    summary: "Get students with search, filters, sorting and pagination",
                    parameters: [
                        {
                            name: "search",
                            in: "query",
                            schema: { type: "string" },
                            description: "Search by name, email or course"
                        },
                        {
                            name: "course",
                            in: "query",
                            schema: { type: "string" }
                        },
                        {
                            name: "enrollmentYear",
                            in: "query",
                            schema: { type: "integer" }
                        },
                        {
                            name: "sortBy",
                            in: "query",
                            schema: {
                                type: "string",
                                enum: ["name", "email", "course", "enrollmentYear"]
                            }
                        },
                        {
                            name: "order",
                            in: "query",
                            schema: {
                                type: "string",
                                enum: ["asc", "desc"]
                            }
                        },
                        {
                            name: "page",
                            in: "query",
                            schema: { type: "integer", example: 1 }
                        },
                        {
                            name: "limit",
                            in: "query",
                            schema: { type: "integer", example: 10 }
                        }
                    ],
                    responses: {
                        200: { description: "Students retrieved successfully" },
                        400: { description: "Invalid query parameters" },
                        401: { description: "Unauthorized" }
                    }
                },

                post: {
                    tags: ["Students"],
                    summary: "Create a new student",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    $ref: "#/components/schemas/StudentInput"
                                }
                            }
                        }
                    },
                    responses: {
                        201: { description: "Student created successfully" },
                        400: { description: "Validation error" },
                        401: { description: "Unauthorized" }
                    }
                }
            },

            "/api/students/{id}": {
                get: {
                    tags: ["Students"],
                    summary: "Get student by ID",
                    parameters: [
                        {
                            name: "id",
                            in: "path",
                            required: true,
                            schema: { type: "string" }
                        }
                    ],
                    responses: {
                        200: { description: "Student retrieved successfully" },
                        404: { description: "Student not found" }
                    }
                },

                put: {
                    tags: ["Students"],
                    summary: "Update student by ID",
                    parameters: [
                        {
                            name: "id",
                            in: "path",
                            required: true,
                            schema: { type: "string" }
                        }
                    ],
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    $ref: "#/components/schemas/StudentInput"
                                }
                            }
                        }
                    },
                    responses: {
                        200: { description: "Student updated successfully" },
                        400: { description: "Validation error" },
                        404: { description: "Student not found" }
                    }
                },

                delete: {
                    tags: ["Students"],
                    summary: "Delete student by ID",
                    parameters: [
                        {
                            name: "id",
                            in: "path",
                            required: true,
                            schema: { type: "string" }
                        }
                    ],
                    responses: {
                        200: { description: "Student deleted successfully" },
                        404: { description: "Student not found" }
                    }
                }
            },

            "/api/students/search": {
                get: {
                    tags: ["Students"],
                    summary: "Search students using the legacy search endpoint",
                    parameters: [
                        {
                            name: "q",
                            in: "query",
                            schema: { type: "string" },
                            description: "Search query"
                        }
                    ],
                    responses: {
                        200: { description: "Search results retrieved successfully" }
                    }
                }
            },

            "/api/students/count": {
                get: {
                    tags: ["Students"],
                    summary: "Get total student count",
                    responses: {
                        200: { description: "Student count retrieved successfully" }
                    }
                }
            }
        }
    },

    apis: ["./src/routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
