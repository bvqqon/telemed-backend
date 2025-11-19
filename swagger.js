const swaggerJSDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "TeleMed Blockchain API",
      version: "1.0.0",
      description: "TeleMed backend API with blockchain audit trail",
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "integer" },
            email: { type: "string" },
            role: { type: "string", enum: ["patient", "doctor", "pharmacy"] },
            createdAt: { type: "string", format: "date-time" }
          }
        },
        Profile: {
          type: "object",
          properties: {
            id: { type: "integer" },
            userId: { type: "integer" },
            fullName: { type: "string" },
            age: { type: "integer" },
            gender: { type: "string" },
            contact: { type: "string" },
            additionalInfo: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" }
          }
        },
        MedicalRecord: {
          type: "object",
          properties: {
            id: { type: "integer" },
            patientId: { type: "integer" },
            doctorId: { type: "integer" },
            diagnosis: { type: "string" },
            notes: { type: "string" },
            date: { type: "integer" }
          }
        },
        Appointment: {
          type: "object",
          properties: {
            id: { type: "integer" },
            doctorId: { type: "integer" },
            patientId: { type: "integer" },
            date: { type: "string" },
            time: { type: "string" },
            notes: { type: "string" },
            status: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" }
          }
        },
        AccessControl: {
          type: "object",
          properties: {
            id: { type: "integer" },
            patientId: { type: "integer" },
            targetUserId: { type: "integer" },
            targetUserType: { type: "string", enum: ["doctor", "pharmacy"] },
            granted: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" }
          }
        },
        Error: {
          type: "object",
          properties: {
            error: { type: "string" }
          }
        }
      }
    },
  },
  apis: ["./routes/*.js"],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = {
  swaggerUi,
  swaggerSpec,
};