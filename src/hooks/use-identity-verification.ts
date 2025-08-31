"use client"

import { useState, useCallback } from "react"
import {
  SAMAIdentityService,
  type IdentityVerificationRequest,
  type IdentityVerificationResult,
} from "@/lib/sama-identity"

export function useIdentityVerification() {
  const [verificationResult, setVerificationResult] = useState<IdentityVerificationResult | null>(null)
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const samaService = SAMAIdentityService.getInstance()

  const initiateVerification = useCallback(async (request: IdentityVerificationRequest) => {
    setIsVerifying(true)
    setError(null)

    try {
      const result = await samaService.initiateVerification(request)
      setVerificationResult(result)
      return result
    } catch (error: any) {
      setError(error.message || "Verification failed")
      throw error
    } finally {
      setIsVerifying(false)
    }
  }, [])

  const performBiometricVerification = useCallback(async () => {
    setIsVerifying(true)
    setError(null)

    try {
      const result = await samaService.performBiometricVerification()
      return result
    } catch (error: any) {
      setError(error.message || "Biometric verification failed")
      throw error
    } finally {
      setIsVerifying(false)
    }
  }, [])

  const sendSMSVerification = useCallback(async (phoneNumber: string) => {
    setIsVerifying(true)
    setError(null)

    try {
      const result = await samaService.sendSMSVerification(phoneNumber)
      return result
    } catch (error: any) {
      setError(error.message || "SMS verification failed")
      throw error
    } finally {
      setIsVerifying(false)
    }
  }, [])

  const verifySMSCode = useCallback(async (verificationId: string, code: string) => {
    setIsVerifying(true)
    setError(null)

    try {
      const result = await samaService.verifySMSCode(verificationId, code)
      return result
    } catch (error: any) {
      setError(error.message || "SMS code verification failed")
      throw error
    } finally {
      setIsVerifying(false)
    }
  }, [])

  const performDocumentVerification = useCallback(async (documentType: string, documentData: string) => {
    setIsVerifying(true)
    setError(null)

    try {
      const result = await samaService.performDocumentVerification(documentType, documentData)
      return result
    } catch (error: any) {
      setError(error.message || "Document verification failed")
      throw error
    } finally {
      setIsVerifying(false)
    }
  }, [])

  const reset = useCallback(() => {
    setVerificationResult(null)
    setError(null)
    setIsVerifying(false)
  }, [])

  return {
    verificationResult,
    isVerifying,
    error,
    initiateVerification,
    performBiometricVerification,
    sendSMSVerification,
    verifySMSCode,
    performDocumentVerification,
    reset,
  }
}
