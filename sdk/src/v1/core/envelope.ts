import * as z from "zod/mini";
import type { YorbisError } from "./errors.js";
import { err, ok, type Result } from "./result.js";

export type SchemaSpec = { kind: "raw" | "envelope"; schema: z.ZodMiniType };
export type ResponseSpec = SchemaSpec | { kind: "binary" };
export type ResponseValue<S extends ResponseSpec> = S extends SchemaSpec
  ? z.output<S["schema"]>
  : ArrayBuffer;

const Envelope = z.object({
  success: z.boolean(),
  code: z.optional(z.string()),
  message: z.optional(z.string()),
  data: z.unknown(),
});

function validate(schema: z.ZodMiniType, value: unknown, body: unknown): Result<unknown, YorbisError> {
  const parsed = schema.safeParse(value);
  if (parsed.success) return ok(parsed.data);
  return err({
    type: "parse",
    message: "Response body does not match the expected schema",
    issues: parsed.error.issues,
    body,
  });
}

export async function parseSuccess(
  response: Response,
  spec: ResponseSpec,
): Promise<Result<unknown, YorbisError>> {
  if (spec.kind === "binary") return ok(await response.arrayBuffer());

  const text = await response.text();
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return err({ type: "parse", message: "Response body is not JSON", issues: null, body: text });
  }

  if (spec.kind === "raw") return validate(spec.schema, json, json);

  const envelope = validate(Envelope, json, json) as Result<z.output<typeof Envelope>, YorbisError>;
  if (!envelope.ok) return envelope;
  if (!envelope.value.success) {
    return err({
      type: "api",
      status: response.status,
      httpStatus: null,
      code: envelope.value.code ?? null,
      message: envelope.value.message ?? "Request failed",
      body: json,
    });
  }
  return validate(spec.schema, envelope.value.data, json);
}
