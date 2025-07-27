
'use server';

/**
 * @fileOverview An AI flow to analyze HTTP security headers for misconfigurations.
 *
 * - surfaceSifter - A function that handles the header analysis process.
 * - SurfaceSifterInput - The input type for the surfaceSifter function.
 * - SurfaceSifterOutput - The return type for the surfaceSifter function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SurfaceSifterInputSchema = z.object({
  url: z.string().url().describe('The URL of the web application to analyze.'),
});
export type SurfaceSifterInput = z.infer<typeof SurfaceSifterInputSchema>;

const SecurityFindingSchema = z.object({
  level: z.enum(['info', 'warning', 'critical', 'good']).describe('The severity level of the finding.'),
  category: z.enum(['CSP', 'CORS', 'General', 'SRI']).describe('The category of the security header.'),
  message: z.string().describe('A description of the security finding.'),
  details: z.string().optional().describe('The raw value of the header or policy.'),
});
type SecurityFinding = z.infer<typeof SecurityFindingSchema>;

const SurfaceSifterOutputSchema = z.object({
  analysis: z.array(SecurityFindingSchema).describe('An array of security analysis findings.'),
  rawHeaders: z.record(z.string()).describe('The raw headers received from the URL.'),
});
export type SurfaceSifterOutput = z.infer<typeof SurfaceSifterOutputSchema>;

export async function surfaceSifter(input: SurfaceSifterInput): Promise<SurfaceSifterOutput> {
  return surfaceSifterFlow(input);
}

const surfaceSifterFlow = ai.defineFlow(
  {
    name: 'surfaceSifterFlow',
    inputSchema: SurfaceSifterInputSchema,
    outputSchema: SurfaceSifterOutputSchema,
  },
  async (input) => {
    let response;
    let body;
    try {
      response = await fetch(input.url, {
        method: 'GET',
        redirect: 'follow',
      });
      body = await response.text();
    } catch (e: any) {
        if (e.cause?.code === 'ENOTFOUND') {
            throw new Error(`Could not resolve host: ${input.url}. Please check the URL and try again.`);
        }
        throw new Error(`Failed to fetch the URL: ${e.message}. The server might be down or blocking requests.`);
    }

    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });

    const analysis: SecurityFinding[] = [];

    // 1. Content-Security-Policy (CSP)
    const csp = headers['content-security-policy'];
    if (csp) {
        if (csp.includes("'unsafe-inline'")) {
            analysis.push({ level: 'warning', category: 'CSP', message: "CSP includes 'unsafe-inline', which allows inline scripts or styles. This can increase the risk of XSS attacks.", details: "Directive with 'unsafe-inline'" });
        }
        if (csp.includes("'unsafe-eval'")) {
            analysis.push({ level: 'warning', category: 'CSP', message: "CSP includes 'unsafe-eval', which allows the use of eval() and similar functions. This can be a security risk.", details: "Directive with 'unsafe-eval'" });
        }
        if (csp.includes("script-src *") || csp.includes("default-src *")) {
             analysis.push({ level: 'critical', category: 'CSP', message: "CSP allows scripts from any source ('*'). This is highly permissive and significantly increases XSS risk.", details: "Permissive script-src or default-src" });
        }
        if (!csp.includes('frame-ancestors')) {
            analysis.push({ level: 'warning', category: 'CSP', message: "CSP is missing the 'frame-ancestors' directive, which makes the site vulnerable to Clickjacking attacks.", details: "Missing 'frame-ancestors'" });
        }
        analysis.push({ level: 'good', category: 'CSP', message: "Content-Security-Policy header is present, which helps prevent XSS and other injection attacks.", details: csp });
    } else {
        analysis.push({ level: 'critical', category: 'CSP', message: "The Content-Security-Policy (CSP) header is missing. This is a critical security control to prevent Cross-Site Scripting (XSS)." });
    }

    // 2. CORS and Fetch Metadata Headers
    const acao = headers['access-control-allow-origin'];
    if (acao) {
        if (acao === '*') {
            analysis.push({ level: 'critical', category: 'CORS', message: "CORS policy is dangerously permissive ('*'). Any website can make requests to this domain, potentially leading to data theft.", details: `Access-Control-Allow-Origin: ${acao}` });
        } else {
            analysis.push({ level: 'good', category: 'CORS', message: "A restrictive Access-Control-Allow-Origin header is in place.", details: `Access-Control-Allow-Origin: ${acao}` });
        }
    }
    
    // 3. General Security Headers
    if (headers['strict-transport-security']) {
        analysis.push({ level: 'good', category: 'General', message: "HTTP Strict-Transport-Security (HSTS) is enabled, protecting against protocol downgrade attacks.", details: `Strict-Transport-Security: ${headers['strict-transport-security']}` });
    } else {
        analysis.push({ level: 'warning', category: 'General', message: "The HTTP Strict-Transport-Security (HSTS) header is not set. The site is vulnerable to man-in-the-middle protocol downgrade attacks." });
    }
    
    if (headers['x-frame-options']) {
        analysis.push({ level: 'good', category: 'General', message: "X-Frame-Options header is present, protecting against Clickjacking.", details: `X-Frame-Options: ${headers['x-frame-options']}` });
    } else if (!csp || !csp.includes('frame-ancestors')) {
        analysis.push({ level: 'warning', category: 'General', message: "The X-Frame-Options header is missing, and CSP's 'frame-ancestors' is not set. This exposes the site to Clickjacking attacks." });
    }

    if (headers['x-content-type-options'] === 'nosniff') {
        analysis.push({ level: 'good', category: 'General', message: "X-Content-Type-Options is set to 'nosniff', preventing browsers from MIME-sniffing a response away from the declared content-type.", details: "X-Content-Type-Options: nosniff" });
    } else {
        analysis.push({ level: 'warning', category: 'General', message: "The X-Content-Type-Options header is not set to 'nosniff'. This could allow attackers to execute scripts disguised as other content types." });
    }

    if (headers['referrer-policy']) {
        analysis.push({ level: 'good', category: 'General', message: "Referrer-Policy header is present, controlling how much referrer information is sent with requests.", details: `Referrer-Policy: ${headers['referrer-policy']}` });
    } else {
        analysis.push({ level: 'info', category: 'General', message: "The Referrer-Policy header is not set. Consider setting one to control referrer information leakage." });
    }

    if (headers['permissions-policy']) {
        analysis.push({ level: 'good', category: 'General', message: "Permissions-Policy header is present, allowing fine-grained control over browser feature access.", details: `Permissions-Policy: ${headers['permissions-policy']}` });
    } else {
        analysis.push({ level: 'info', category: 'General', message: "The Permissions-Policy header is not set. This header can be used to restrict access to powerful browser features (e.g., camera, microphone)." });
    }

    // 4. Subresource Integrity (SRI)
    const scriptRegex = /<script[^>]+src=["']([^"']+)["'][^>]*>/g;
    const linkRegex = /<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["'][^>]*>/g;
    let match;
    let sriAssetsFound = 0;
    
    while ((match = scriptRegex.exec(body)) !== null) {
      const fullTag = match[0];
      const src = match[1];
      if (!fullTag.includes('integrity=')) {
        analysis.push({ level: 'warning', category: 'SRI', message: `Script loaded from ${new URL(src, input.url).hostname} is missing the 'integrity' attribute.`, details: `Tag: ${fullTag.substring(0, 100)}...` });
      } else {
        sriAssetsFound++;
      }
    }
    
    while ((match = linkRegex.exec(body)) !== null) {
      const fullTag = match[0];
      const href = match[1];
      if (!fullTag.includes('integrity=')) {
        analysis.push({ level: 'warning', category: 'SRI', message: `Stylesheet from ${new URL(href, input.url).hostname} is missing the 'integrity' attribute.`, details: `Tag: ${fullTag.substring(0, 100)}...` });
      } else {
        sriAssetsFound++;
      }
    }
    
    if (sriAssetsFound > 0) {
        analysis.push({ level: 'good', category: 'SRI', message: `${sriAssetsFound} external assets are using Subresource Integrity.` });
    }


    return {
      analysis,
      rawHeaders: headers,
    };
  }
);
