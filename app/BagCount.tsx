'use client'
import Link from 'next/link'
import { useBag } from '@/lib/bag'
export default function BagCount() { return <Link href="/bag">Bag ({useBag().reduce((s, l) => s + l.q, 0)})</Link> }
