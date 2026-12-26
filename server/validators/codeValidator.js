const { z } = require("zod");

const supportedLanguages = [
  "javascript",
  "typescript",
  "jsx",
  "tsx",
  "python",
  "java",
  "cpp",
  "c",
  "html",
  "css",
  "json",
  "sql",
];

const codeRequestSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Code cannot be empty.")
    .max(50000, "Code cannot exceed 50,000 characters."),
  language: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (value) => supportedLanguages.includes(value),
      "Unsupported programming language.",
    ),
  instructions: z
    .string()
    .max(1000, "Instructions cannot exceed 1,000 characters.")
    .optional(),
});

const validateCodeRequest = (req, res, next) => {
  const result = codeRequestSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid code request.",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = result.data;
  next();
};

module.exports = {
  supportedLanguages,
  codeRequestSchema,
  validateCodeRequest,
};
