'use server';

/**
 * @fileOverview JWT (JSON Web Token) debugger and decoder with security analysis.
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

const SecurityAnalysisSchema = z.object({
    level: z.enum(['info', 'warning', 'critical']).describe('The severity level of the finding.'),
    message: z.string().describe('A description of the security finding.'),
});

const JwtDebuggerOutputSchema = z.object({
  header: z.record(z.any()).describe('The decoded header of the JWT.'),
  payload: z.record(z.any()).describe('The decoded payload of the JWT.'),
  signatureValid: z.boolean().describe('Whether the JWT signature is valid (not checked).'),
  securityAnalysis: z.array(SecurityAnalysisSchema).describe('An array of security analysis findings and advice.'),
});
export type JwtDebuggerOutput = z.infer<typeof JwtDebuggerOutputSchema>;

export async function jwtDebugger(input: JwtDebuggerInput): Promise<JwtDebuggerOutput> {
  return jwtDebuggerFlow(input);
}

const jwtDebuggerFlow = ai.defineFlow(
  {
    name: 'jwtDebuggerFlow',
    inputSchema: JwtDebuggerInputSchema,
    outputSchema: JwtDebuggerOutputSchema,
  },
  async (input) => {
    try {
      const tokenParts = input.jwtToken.split('.');
      if (tokenParts.length !== 3) {
        throw new Error('Invalid JWT format: A JWT must have three parts separated by dots.');
      }

      const headerBase64 = tokenParts[0];
      const payloadBase64 = tokenParts[1];
      
      if (!headerBase64 || !payloadBase64) {
        throw new Error('Invalid JWT format: Header or payload is missing.');
      }

      const headerDecoded = JSON.parse(atob(headerBase64.replace(/-/g, '+').replace(/_/g, '/')));
      const payloadDecoded = JSON.parse(atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/')));
      
      const securityAnalysis: z.infer<typeof SecurityAnalysisSchema>[] = [];

      // Security Checks
      if (headerDecoded.alg === 'none') {
        securityAnalysis.push({
          level: 'critical',
          message: 'Critical vulnerability: The algorithm is "none". This allows attackers to bypass signature verification entirely by creating forged tokens.',
        });
      }

      if (headerDecoded.alg === 'HS256' || headerDecoded.alg === 'HS384' || headerDecoded.alg === 'HS512') {
         securityAnalysis.push({
          level: 'warning',
          message: `Symmetric algorithm (${headerDecoded.alg}) used. Ensure the secret key is strong and not exposed on the client-side. Asymmetric algorithms (like RS256) are generally safer for public-facing applications.`,
        });
      }

      const nowInSeconds = Math.floor(Date.now() / 1000);
      if (payloadDecoded.exp && payloadDecoded.exp < nowInSeconds) {
        securityAnalysis.push({
          level: 'info',
          message: `Token has expired. Expiration was at ${new Date(payloadDecoded.exp * 1000).toLocaleString()}.`,
        });
      }

       if (!payloadDecoded.exp) {
        securityAnalysis.push({
          level: 'warning',
          message: 'The token has no expiration claim ("exp"). Tokens should always have a limited lifetime to reduce the risk of session hijacking.',
        });
      }

      if (!payloadDecoded.iat) {
        securityAnalysis.push({
          level: 'info',
          message: 'The token is missing the "iat" (issued at) claim. This is useful for tracking token age.'
        });
      }

       if (!payloadDecoded.aud) {
        securityAnalysis.push({
          level: 'info',
          message: 'The token is missing the "aud" (audience) claim. Specifying an audience can prevent misuse of the token across different applications.'
        });
      }
      
       if (!payloadDecoded.iss) {
        securityAnalysis.push({
          level: 'info',
          message: 'The token is missing the "iss" (issuer) claim. This helps verify that the token was issued by a trusted party.'
        });
      }


      const output: JwtDebuggerOutput = {
        header: headerDecoded,
        payload: payloadDecoded,
        signatureValid: true, // Placeholder
        securityAnalysis,
      };

      return output;
    } catch (error: any) {
      console.error('JWT Decoding Error:', error.message);
      if (error instanceof SyntaxError) {
          throw new Error('JWT Decoding Error: The token header or payload is not valid JSON.');
      }
      if (error.message.includes('Not valid Base64')) {
         throw new Error('JWT Decoding Error: The token is not valid Base64Url encoded.');
      }
      throw new Error(`JWT Decoding Error: ${error.message}`);
    }
  }
);
