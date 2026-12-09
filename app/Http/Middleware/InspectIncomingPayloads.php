<?php

namespace App\Http\Middleware;

use App\Services\ThreatDetector;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Memeriksa payload masuk (query string dan body) terhadap indikasi serangan SQLi, XSS, atau Path Traversal.
 */
class InspectIncomingPayloads
{
    public function __construct(private readonly ThreatDetector $detector)
    {
    }

    public function handle(Request $request, Closure $next): Response
    {
        if (in_array($request->method(), ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], true)) {
            $this->detector->inspectRequest($request);
        }

        return $next($request);
    }
}
