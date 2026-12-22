'use client'
import { useEffect } from 'react'
import { writeBag } from '@/lib/bag'
export default function Clear() { useEffect(() => writeBag([]), []); return null }
