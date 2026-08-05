import { Request,Response,NextFunction } from "express";
import {env} from '@/config/env'
import { AppError } from "@/utils/AppError";
import { success } from "zod";

export const errorHandler = (err:Error,req:Request,res:Response,next:NextFunction)=>{
  if(err  instanceof AppError){
    return res.status(err.statusCode).json({
      success:false,
      message: err.message
    })
  }
  console.log("UNEXPECTED_ERROR: ",err);
  
  return res.status(500).json({
    success:false,
    message: env.nodeEnv === "development" ? err.message : "Something went wrong!"
  })
}

export function notFoundHandler(req:Request,res:Response){
  return res.status(404).json({
    success:false,
    messsage:`Route ${req.originalUrl} not found`,
  })
}

