import { NextRequest, NextResponse } from "next/server";

export function getCorsHeaders(req?: NextRequest) {
  const origin = req?.headers.get("origin") || "*";
  
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, Cookie, X-Requested-With",
    "Access-Control-Allow-Credentials": "true",
  };
}

export function handleOptions(req?: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req),
  });
}
