
"use server";

import { jwtDebugger, type JwtDebuggerInput } from "@/ai/flows/jwt-debugger";
import { surfaceSifter, type SurfaceSifterInput } from "@/ai/flows/surface-sifter";

export async function debugJwtToken(input: JwtDebuggerInput) {
  try {
    const result = await jwtDebugger(input);
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message || "An unknown error occurred." };
  }
}

export async function siftSurface(input: SurfaceSifterInput) {
  try {
    const result = await surfaceSifter(input);
    return { success: true, data: result };
  } catch (error: any) {
    return { success: false, error: error.message || "An unknown error occurred." };
  }
}
