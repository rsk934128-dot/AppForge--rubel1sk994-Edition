'use server';

/**
 * @fileOverview JWT (JSON Web Token) debugger and decoder with deep security analysis.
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
export type SecurityAnalysis = z.infer<typeof SecurityAnalysisSchema>;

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
      
      const securityAnalysis: SecurityAnalysis[] = [];
      const nowInSeconds = Math.floor(Date.now() / 1000);

      // == Header Analysis ==
      if (headerDecoded.alg === 'none') {
        securityAnalysis.push({
          level: 'critical',
          message: 'Algorithm is "none". This token is unsecured and can be forged by anyone to bypass authentication.',
        });
      }
      if (['HS256', 'HS384', 'HS512'].includes(headerDecoded.alg)) {
         securityAnalysis.push({
          level: 'warning',
          message: `Symmetric algorithm (${headerDecoded.alg}) used. Ensure the secret key is strong and never exposed client-side. Asymmetric algorithms (RS256, ES256) are safer for most web applications.`,
        });
      }

      // == Payload Claim Analysis ==
      if (payloadDecoded.exp) {
        if (payloadDecoded.exp < nowInSeconds) {
            securityAnalysis.push({
                level: 'info',
                message: `Token has expired. Expiration was at ${new Date(payloadDecoded.exp * 1000).toLocaleString()}.`,
            });
        }
      } else {
        securityAnalysis.push({
          level: 'critical',
          message: 'No expiration claim ("exp") found. This token never expires, posing a major security risk for replay attacks and session hijacking.',
        });
      }
      
      if (payloadDecoded.nbf && payloadDecoded.nbf > nowInSeconds) {
        securityAnalysis.push({
            level: 'info',
            message: `Token is not yet valid. It becomes valid at ${new Date(payloadDecoded.nbf * 1000).toLocaleString()}.`,
        });
      }

      if (!payloadDecoded.iat) {
        securityAnalysis.push({
          level: 'info',
          message: 'The "iat" (issued at) claim is missing. This claim is useful for tracking token age and identifying old tokens.',
        });
      }

       if (!payloadDecoded.aud) {
        securityAnalysis.push({
          level: 'warning',
          message: 'The "aud" (audience) claim is missing. Specifying an audience prevents the token from being used across different applications or APIs, which could be a security risk.',
        });
      }
      
       if (!payloadDecoded.iss) {
        securityAnalysis.push({
          level: 'warning',
          message: 'The "iss" (issuer) claim is missing. This helps verify that the token was issued by a trusted party, preventing token forgery from untrusted sources.',
        });
      }
      
      // == Privilege Escalation Scan ==
      const privilegeKeys = ['admin', 'is_admin', 'is_superuser', 'superuser', 'role', 'roles'];
      const highPrivilegeValues = ['admin', 'superuser', 'root', 'administrator', true];

      for (const key in payloadDecoded) {
        if (privilegeKeys.includes(key.toLowerCase())) {
          const value = payloadDecoded[key];
          if (Array.isArray(value) ? value.some(v => highPrivilegeValues.includes(v)) : highPrivilegeValues.includes(value)) {
             securityAnalysis.push({
                level: 'critical',
                message: `Potential privilege escalation vector found. The claim "${key}": "${value}" grants high-level access. Ensure this is intentional and properly validated on the server.`,
             });
          }
        }
      }


      const output: JwtDebuggerOutput = {
        header: headerDecoded,
        payload: payloadDecoded,
        signatureValid: true, // Placeholder - signature validation is not performed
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
