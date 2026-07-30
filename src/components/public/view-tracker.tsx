"use client";
import { useEffect } from "react";
export function ViewTracker({profileId,enabled}:{profileId:string;enabled:boolean}){useEffect(()=>{if(enabled)fetch("/api/analytics/view",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({profileId}),keepalive:true}).catch(()=>{})},[profileId,enabled]);return null}
