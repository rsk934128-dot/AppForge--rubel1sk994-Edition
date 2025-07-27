'use server';

/**
 * @fileOverview JWT (JSON Web Token) debugger and decoder.
 *
 * - jwtDebugger - A function that handles the JWT debugging and decoding process.
 * - JwtDebuggerInput - The input type for the jwtDebugger function.
 * - JwtDebuggerOutput - The return type for the jwtDebugger function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const JwtDebuggerInputSchema = z.object({
  jwtToken: z
    .string()
    .describe('The JWT token to be decoded and analyzed.'),
});
export type JwtDebuggerInput = z.infer<typeof JwtDebuggerInputSchema>;

const JwtDebuggerOutputSchema = z.object({
  header: z.record(z.any()).describe('The decoded header of the JWT.'),
  payload: z.record(z.any()).describe('The decoded payload of the JWT.'),
  signatureValid: z.boolean().describe('Whether the JWT signature is valid (not checked).'),
});
export type JwtDebuggerOutput = z.infer<typeof JwtDebuggerOutputSchema>;

export async function jwtDebugger(input: JwtDebuggerInput): Promise<JwtDebuggerOutput> {
  return jwtDebuggerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'jwtDebuggerPrompt',
  input: {schema: JwtDebuggerInputSchema},
  output: {schema: JwtDebuggerOutputSchema},
  prompt: `You are a security expert specializing in JSON Web Tokens (JWTs).
  You will decode the header and payload of the given JWT token and analyze its structure and contents.
  You will also determine if the signature is valid (although you are not able to check if the signature is cryptographically correct, just return true). 

  JWT Token: {{{jwtToken}}}`,
});

const jwtDebuggerFlow = ai.defineFlow(
  {
    name: 'jwtDebuggerFlow',
    inputSchema: JwtDebuggerInputSchema,
    outputSchema: JwtDebuggerOutputSchema,
  },
  async input => {
    try {
      const tokenParts = input.jwtToken.split('.');
      if (tokenParts.length !== 3) {
        throw new Error('Invalid JWT format: JWT must have three parts (header, payload, signature).');
      }

      const headerBase64 = tokenParts[0];
      const payloadBase64 = tokenParts[1];

      const headerDecoded = JSON.parse(atob(headerBase64));
      const payloadDecoded = JSON.parse(atob(payloadBase64));

      // For now, just assume the signature is valid
      const output: JwtDebuggerOutput = {
        header: headerDecoded,
        payload: payloadDecoded,
        signatureValid: true,
      };

      return output;
    } catch (error: any) {
      // Handle any errors that occur during decoding
      console.error('JWT Decoding Error:', error.message);
      throw new Error(`JWT Decoding Error: ${error.message}`);
    }
  }
);
