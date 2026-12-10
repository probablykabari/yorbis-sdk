import * as z from "zod/mini";

export const UnknownRecord = z.record(z.string(), z.unknown());

// A response field the schema does not mark as required: an absent key or a JSON null both parse to null.
export const orNull = <T extends z.ZodMiniType>(schema: T) => z._default(z.nullable(schema), null);
