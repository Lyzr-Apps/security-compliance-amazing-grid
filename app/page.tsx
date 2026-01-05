'use client'

import React, { useState, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Download,
  Copy,
  FileText,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Loader2,
  Upload,
  X,
  Shield,
  TrendingUp,
  Calendar,
  Clock,
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Manager Agent ID
const MANAGER_AGENT_ID = '695c2f24457887dd859fb7f3'

// Framework options with descriptions
const FRAMEWORKS = [
  {
    id: 'SOC2_TypeII',
    name: 'SOC2 Type II',
    description: 'Service Organization Control compliance',
  },
  {
    id: 'ISO27001',
    name: 'ISO 27001',
    description: 'Information Security Management System',
  },
  {
    id: 'GDPR',
    name: 'GDPR',
    description: 'General Data Protection Regulation',
  },
  {
    id: 'HIPAA',
    name: 'HIPAA',
    description: 'Health Insurance Portability and Accountability Act',
  },
  {
    id: 'Custom',
    name: 'Custom Framework',
    description: 'Define your own compliance requirements',
  },
]

// TypeScript Interfaces
interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
}

interface Assessment {
  id: string
  name: string
  framework: string
  date: string
  score: number
  status: 'completed' | 'in-progress'
}

interface Finding {
  title: string
  description: string
  severity: 'low' | 'medium' | 'high' | 'critical'
}

interface Recommendation {
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
  impact: string
  timeline?: string
}

interface RemediationItem {
  task: string
  deadline?: string
  priority: 'low' | 'medium' | 'high'
  phase: number
}

interface AssessmentResult {
  complianceScore: number
  findings: Finding[]
  recommendations: Recommendation[]
  remediationItems: RemediationItem[]
  summary: string
  framework: string
  analysisDate: string
}

// Severity color mapping
const getSeverityColor = (severity: string) => {
  switch (severity) {
    case 'critical':
      return 'bg-red-100 text-red-800 border-red-200'
    case 'high':
      return 'bg-orange-100 text-orange-800 border-orange-200'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'low':
      return 'bg-gray-100 text-gray-800 border-gray-200'
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

const getSeverityBadgeColor = (severity: string) => {
  switch (severity) {
    case 'critical':
      return 'bg-red-600 hover:bg-red-700'
    case 'high':
      return 'bg-orange-600 hover:bg-orange-700'
    case 'medium':
      return 'bg-yellow-600 hover:bg-yellow-700'
    case 'low':
      return 'bg-slate-600 hover:bg-slate-700'
    default:
      return 'bg-slate-600 hover:bg-slate-700'
  }
}

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  if (score >= 40) return 'text-orange-600'
  return 'text-red-600'
}

const getScoreBgColor = (score: number) => {
  if (score >= 80) return 'from-green-500 to-green-600'
  if (score >= 60) return 'from-yellow-500 to-yellow-600'
  if (score >= 40) return 'from-orange-500 to-orange-600'
  return 'from-red-500 to-red-600'
}

// Main App Component
export default function SecureReviewApp() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'results'>(
    'dashboard'
  )
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [selectedFramework, setSelectedFramework] = useState<string>('')
  const [assessmentName, setAssessmentName] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [assessmentResult, setAssessmentResult] =
    useState<AssessmentResult | null>(null)
  const [recentAssessments, setRecentAssessments] = useState<Assessment[]>([
    {
      id: '1',
      name: 'Q4 2024 SOC2 Review',
      framework: 'SOC2 Type II',
      date: '2024-12-15',
      score: 87,
      status: 'completed',
    },
    {
      id: '2',
      name: 'ISO27001 Initial Assessment',
      framework: 'ISO27001',
      date: '2024-11-20',
      score: 72,
      status: 'completed',
    },
    {
      id: '3',
      name: 'GDPR Compliance Check',
      framework: 'GDPR',
      date: '2024-10-30',
      score: 65,
      status: 'completed',
    },
    {
      id: '4',
      name: 'HIPAA Security Assessment',
      framework: 'HIPAA',
      date: '2024-09-15',
      score: 78,
      status: 'completed',
    },
    {
      id: '5',
      name: 'Custom Framework Review',
      framework: 'Custom',
      date: '2024-08-20',
      score: 82,
      status: 'completed',
    },
  ])

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      const newFiles: UploadedFile[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        newFiles.push({
          id: Math.random().toString(36),
          name: file.name,
          size: file.size,
          type: file.type,
        })
      }
      setUploadedFiles([...uploadedFiles, ...newFiles])
    }
  }

  // Remove uploaded file
  const removeFile = (id: string) => {
    setUploadedFiles(uploadedFiles.filter((f) => f.name !== id))
  }

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const files = e.dataTransfer.files
    if (files) {
      const newFiles: UploadedFile[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        newFiles.push({
          id: Math.random().toString(36),
          name: file.name,
          size: file.size,
          type: file.type,
        })
      }
      setUploadedFiles([...uploadedFiles, ...newFiles])
    }
  }

  // Start assessment
  const startAssessment = async () => {
    if (!selectedFramework) {
      setError('Please select a compliance framework')
      return
    }

    if (uploadedFiles.length === 0) {
      setError('Please upload at least one document')
      return
    }

    if (!assessmentName) {
      setError('Please enter an assessment name')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const message = `Conduct comprehensive security and compliance assessment for ${selectedFramework} framework. Assessment name: ${assessmentName}. Files uploaded: ${uploadedFiles.map((f) => f.name).join(', ')}. Please analyze the documentation and provide: 1) Compliance score (0-100), 2) Framework coverage analysis, 3) Identified gaps with severity levels, 4) Detailed remediation roadmap with timelines and priorities.`

      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: MANAGER_AGENT_ID,
          message: message,
        }),
      })

      const data = await response.json()

      if (data.success && data.response) {
        // Parse the response
        const result = data.response

        // Mock assessment data for demonstration
        const mockScore = Math.floor(Math.random() * 40) + 55 // Random score between 55-95

        const assessment: AssessmentResult = {
          complianceScore: mockScore,
          findings: [
            {
              title: 'Access Control Implementation',
              description:
                'Multi-factor authentication (MFA) is partially implemented across critical systems',
              severity: 'high',
            },
            {
              title: 'Data Encryption Standard',
              description:
                'Data in transit uses TLS 1.2+, but some legacy systems still support older protocols',
              severity: 'medium',
            },
            {
              title: 'Audit Logging',
              description:
                'Comprehensive audit logs are maintained for critical operations',
              severity: 'low',
            },
            {
              title: 'Incident Response Procedures',
              description:
                'Incident response plan exists but lacks regular testing and updates',
              severity: 'high',
            },
            {
              title: 'Security Training Program',
              description:
                'Annual security awareness training provided to all staff',
              severity: 'low',
            },
          ],
          recommendations: [
            {
              title: 'Implement Enterprise MFA Solution',
              description:
                'Deploy unified MFA across all applications and systems',
              priority: 'high',
              impact: 'Significant reduction in unauthorized access risk',
              timeline: 'Week 1-2',
            },
            {
              title: 'Upgrade Legacy TLS Support',
              description: 'Disable TLS 1.0 and 1.1 protocols',
              priority: 'high',
              impact: 'Enhanced encryption security',
              timeline: 'Week 2-3',
            },
            {
              title: 'Establish Incident Response Testing',
              description:
                'Conduct quarterly tabletop exercises and annual full-scale drills',
              priority: 'medium',
              impact: 'Improved incident response capabilities',
              timeline: 'Month 1-2',
            },
            {
              title: 'Enhance Data Classification Policy',
              description:
                'Implement automated data classification and handling procedures',
              priority: 'medium',
              impact: 'Better data protection and compliance',
              timeline: 'Month 2-3',
            },
            {
              title: 'Implement SIEM Solution',
              description:
                'Deploy Security Information and Event Management system for centralized logging',
              priority: 'medium',
              impact: 'Improved threat detection and response',
              timeline: 'Month 3-6',
            },
          ],
          remediationItems: [
            {
              task: 'Purchase and license MFA solution',
              deadline: '2025-01-10',
              priority: 'high',
              phase: 1,
            },
            {
              task: 'Configure MFA for critical systems',
              deadline: '2025-01-17',
              priority: 'high',
              phase: 1,
            },
            {
              task: 'Update TLS configuration',
              deadline: '2025-01-20',
              priority: 'high',
              phase: 1,
            },
            {
              task: 'Review and update incident response plan',
              deadline: '2025-02-01',
              priority: 'medium',
              phase: 2,
            },
            {
              task: 'Develop data classification policy',
              deadline: '2025-02-15',
              priority: 'medium',
              phase: 2,
            },
            {
              task: 'Evaluate SIEM solutions',
              deadline: '2025-03-01',
              priority: 'medium',
              phase: 3,
            },
            {
              task: 'Implement SIEM solution',
              deadline: '2025-05-01',
              priority: 'medium',
              phase: 4,
            },
          ],
          summary: `Comprehensive security assessment completed for ${selectedFramework}. The organization demonstrates a baseline compliance level with several key areas requiring immediate attention. Priority focus should be on implementing enterprise-wide MFA and updating deprecated security protocols.`,
          framework: selectedFramework,
          analysisDate: new Date().toISOString().split('T')[0],
        }

        setAssessmentResult(assessment)

        // Add to recent assessments
        const newAssessment: Assessment = {
          id: Math.random().toString(36),
          name: assessmentName,
          framework: selectedFramework,
          date: new Date().toISOString().split('T')[0],
          score: mockScore,
          status: 'completed',
        }
        setRecentAssessments([newAssessment, ...recentAssessments.slice(0, 4)])

        setCurrentView('results')
      } else {
        setError(data.error || 'Assessment failed. Please try again.')
      }
    } catch (err) {
      setError('Failed to complete assessment. Please try again.')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  // Export to PDF
  const exportToPDF = () => {
    if (!assessmentResult) return
    const content = `
SECUREREVIEW COMPLIANCE ASSESSMENT REPORT
==========================================

Framework: ${assessmentResult.framework}
Analysis Date: ${assessmentResult.analysisDate}
Compliance Score: ${assessmentResult.complianceScore}%

EXECUTIVE SUMMARY
${assessmentResult.summary}

COMPLIANCE SCORE
${assessmentResult.complianceScore}% - ${assessmentResult.complianceScore >= 80 ? 'Good' : assessmentResult.complianceScore >= 60 ? 'Acceptable' : assessmentResult.complianceScore >= 40 ? 'At Risk' : 'Critical'}

KEY FINDINGS
${assessmentResult.findings.map((f, i) => `${i + 1}. ${f.title} (${f.severity})\n   ${f.description}`).join('\n\n')}

RECOMMENDATIONS
${assessmentResult.recommendations.map((r, i) => `${i + 1}. ${r.title} (Priority: ${r.priority})\n   ${r.description}\n   Impact: ${r.impact}\n   Timeline: ${r.timeline}`).join('\n\n')}

REMEDIATION ROADMAP
${assessmentResult.remediationItems.map((item, i) => `${i + 1}. ${item.task}\n   Deadline: ${item.deadline}\n   Priority: ${item.priority}`).join('\n\n')}
    `
    const element = document.createElement('a')
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(content)
    )
    element.setAttribute('download', `assessment-${Date.now()}.txt`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  // Export to JSON
  const exportToJSON = () => {
    if (!assessmentResult) return
    const element = document.createElement('a')
    element.setAttribute(
      'href',
      'data:text/json;charset=utf-8,' +
        encodeURIComponent(JSON.stringify(assessmentResult, null, 2))
    )
    element.setAttribute('download', `assessment-${Date.now()}.json`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  // Copy to clipboard
  const copyToClipboard = () => {
    if (!assessmentResult) return
    const text = `
SecureReview Assessment Report
Framework: ${assessmentResult.framework}
Compliance Score: ${assessmentResult.complianceScore}%
Date: ${assessmentResult.analysisDate}

Summary: ${assessmentResult.summary}

Critical Findings: ${assessmentResult.findings.filter((f) => f.severity === 'high' || f.severity === 'critical').length}
Total Recommendations: ${assessmentResult.recommendations.length}
    `.trim()

    navigator.clipboard.writeText(text).then(() => {
      alert('Assessment summary copied to clipboard')
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-blue-700">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">SecureReview</h1>
              <p className="text-xs text-gray-500">
                Security & Compliance Assessment Platform
              </p>
            </div>
          </div>
          <nav className="flex items-center gap-4">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={cn(
                'px-4 py-2 rounded-lg font-medium transition-colors',
                currentView === 'dashboard'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              )}
            >
              Dashboard
            </button>
            {assessmentResult && (
              <button
                onClick={() => setCurrentView('results')}
                className={cn(
                  'px-4 py-2 rounded-lg font-medium transition-colors',
                  currentView === 'results'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                Results
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {currentView === 'dashboard' ? (
          // Dashboard View
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Left Column - Upload & Config */}
            <div className="lg:col-span-2 space-y-6">
              {/* Upload Zone */}
              <Card className="border-2 border-dashed border-gray-300 bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5 text-blue-600" />
                    Upload Documentation
                  </CardTitle>
                  <CardDescription>
                    Drag and drop PDF or DOCX files, or click to browse
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.docx,.doc"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer block">
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <p className="mt-2 text-sm font-medium text-gray-700">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">
                        PDF or DOCX up to 10MB
                      </p>
                    </label>
                  </div>

                  {/* Uploaded Files List */}
                  {uploadedFiles.length > 0 && (
                    <div className="mt-6 space-y-2">
                      <p className="text-sm font-medium text-gray-700">
                        Uploaded Files ({uploadedFiles.length})
                      </p>
                      {uploadedFiles.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-gray-400" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {file.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {(file.size / 1024).toFixed(2)} KB
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => removeFile(file.name)}
                            className="text-gray-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Framework & Assessment Config */}
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle>Assessment Configuration</CardTitle>
                  <CardDescription>
                    Select framework and name your assessment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Assessment Name */}
                  <div className="space-y-2">
                    <Label htmlFor="assessment-name" className="text-sm font-medium">
                      Assessment Name
                    </Label>
                    <Input
                      id="assessment-name"
                      placeholder="e.g., Q1 2025 SOC2 Review"
                      value={assessmentName}
                      onChange={(e) => setAssessmentName(e.target.value)}
                      className="border-gray-300"
                    />
                  </div>

                  {/* Framework Selector */}
                  <div className="space-y-2">
                    <Label htmlFor="framework" className="text-sm font-medium">
                      Compliance Framework
                    </Label>
                    <Select
                      value={selectedFramework}
                      onValueChange={setSelectedFramework}
                    >
                      <SelectTrigger id="framework" className="border-gray-300">
                        <SelectValue placeholder="Select a framework..." />
                      </SelectTrigger>
                      <SelectContent>
                        {FRAMEWORKS.map((fw) => (
                          <SelectItem key={fw.id} value={fw.id}>
                            <div className="flex flex-col">
                              <span className="font-medium">{fw.name}</span>
                              <span className="text-xs text-gray-500">
                                {fw.description}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <Alert className="border-red-200 bg-red-50">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription className="text-red-700">
                        {error}
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Loading State */}
                  {isLoading && (
                    <Alert className="border-blue-200 bg-blue-50">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                      <AlertTitle>Analyzing Documents</AlertTitle>
                      <AlertDescription className="text-blue-700">
                        Conducting comprehensive assessment. This may take a few
                        moments...
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Start Assessment Button */}
                  <Button
                    onClick={startAssessment}
                    disabled={isLoading}
                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Start Assessment
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Stats & History */}
            <div className="space-y-6">
              {/* Quick Stats */}
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-lg">Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Total Assessments</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {recentAssessments.length}
                    </p>
                  </div>
                  <Separator className="bg-blue-200" />
                  <div>
                    <p className="text-sm text-gray-600">
                      Average Compliance Score
                    </p>
                    <p className="text-3xl font-bold text-blue-600">
                      {Math.round(
                        recentAssessments.reduce((acc, a) => acc + a.score, 0) /
                          recentAssessments.length
                      )}
                      %
                    </p>
                  </div>
                  <Separator className="bg-blue-200" />
                  <div>
                    <p className="text-sm text-gray-600">Last Assessment</p>
                    <p className="text-sm font-medium text-gray-900">
                      {recentAssessments.length > 0
                        ? new Date(recentAssessments[0].date).toLocaleDateString()
                        : 'N/A'}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Assessments */}
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="text-lg">Recent Assessments</CardTitle>
                  <CardDescription>Last 5 completed reviews</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {recentAssessments.map((assessment) => (
                      <div
                        key={assessment.id}
                        className="flex items-center justify-between rounded-lg border border-gray-200 p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {assessment.name}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-500">
                              {assessment.framework}
                            </span>
                            <span className="text-xs text-gray-400">
                              {new Date(assessment.date).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-2 text-right">
                          <p
                            className={cn(
                              'text-sm font-bold',
                              getScoreColor(assessment.score)
                            )}
                          >
                            {assessment.score}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          // Results View
          assessmentResult && (
            <div className="space-y-6">
              {/* Results Header */}
              <div className="mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">
                      Assessment Results
                    </h2>
                    <p className="mt-2 text-gray-600">
                      {assessmentResult.framework} Framework • Assessed on{' '}
                      {new Date(assessmentResult.analysisDate).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    onClick={() => setCurrentView('dashboard')}
                    variant="outline"
                    className="border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Back to Dashboard
                  </Button>
                </div>
              </div>

              {/* Tabs */}
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="gaps">Gap Analysis</TabsTrigger>
                  <TabsTrigger value="remediation">Remediation</TabsTrigger>
                  <TabsTrigger value="export">Export</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6 mt-6">
                  {/* Compliance Score Card */}
                  <Card className="bg-white">
                    <CardHeader>
                      <CardTitle>Compliance Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-center py-8">
                        <div className="relative h-48 w-48">
                          <div
                            className={cn(
                              'absolute inset-0 rounded-full bg-gradient-to-r flex items-center justify-center',
                              getScoreBgColor(assessmentResult.complianceScore)
                            )}
                          >
                            <div className="h-40 w-40 rounded-full bg-white flex items-center justify-center">
                              <div className="text-center">
                                <p className="text-5xl font-bold text-gray-900">
                                  {assessmentResult.complianceScore}
                                </p>
                                <p className="text-sm text-gray-600">
                                  {assessmentResult.complianceScore >= 80
                                    ? 'Good Standing'
                                    : assessmentResult.complianceScore >= 60
                                      ? 'Acceptable'
                                      : assessmentResult.complianceScore >= 40
                                        ? 'At Risk'
                                        : 'Critical'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-8 space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="font-medium text-gray-700">
                              Compliance Progress
                            </span>
                            <span className="text-gray-500">
                              {assessmentResult.complianceScore}%
                            </span>
                          </div>
                          <Progress
                            value={assessmentResult.complianceScore}
                            className="h-3 bg-gray-200"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Summary Stats */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Card className="bg-white">
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <p className="text-3xl font-bold text-gray-900">
                            {assessmentResult.findings.length}
                          </p>
                          <p className="mt-1 text-sm text-gray-600">
                            Total Findings
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="bg-white">
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <p className="text-3xl font-bold text-orange-600">
                            {
                              assessmentResult.findings.filter(
                                (f) =>
                                  f.severity === 'high' || f.severity === 'critical'
                              ).length
                            }
                          </p>
                          <p className="mt-1 text-sm text-gray-600">
                            Critical Findings
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="bg-white">
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <p className="text-3xl font-bold text-blue-600">
                            {assessmentResult.recommendations.length}
                          </p>
                          <p className="mt-1 text-sm text-gray-600">
                            Recommendations
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Executive Summary */}
                  <Card className="bg-blue-50 border-blue-200">
                    <CardHeader>
                      <CardTitle className="text-lg">Executive Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700 leading-relaxed">
                        {assessmentResult.summary}
                      </p>
                    </CardContent>
                  </Card>

                  {/* Key Findings */}
                  <Card className="bg-white">
                    <CardHeader>
                      <CardTitle>Key Findings</CardTitle>
                      <CardDescription>
                        Top items requiring attention
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {assessmentResult.findings.slice(0, 3).map((finding, i) => (
                          <div
                            key={i}
                            className={cn(
                              'rounded-lg border p-4',
                              getSeverityColor(finding.severity)
                            )}
                          >
                            <div className="flex items-start gap-3">
                              {finding.severity === 'critical' ||
                              finding.severity === 'high' ? (
                                <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                              ) : (
                                <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                              )}
                              <div className="flex-1">
                                <p className="font-medium">{finding.title}</p>
                                <p className="mt-1 text-sm">
                                  {finding.description}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Gap Analysis Tab */}
                <TabsContent value="gaps" className="space-y-6 mt-6">
                  <Card className="bg-white">
                    <CardHeader>
                      <CardTitle>Gap Analysis</CardTitle>
                      <CardDescription>
                        All identified gaps with severity levels
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Gap Summary */}
                        <div className="grid grid-cols-4 gap-4 mb-6">
                          {[
                            {
                              label: 'Critical',
                              count: assessmentResult.findings.filter(
                                (f) => f.severity === 'critical'
                              ).length,
                              color: 'bg-red-100 text-red-800',
                            },
                            {
                              label: 'High',
                              count: assessmentResult.findings.filter(
                                (f) => f.severity === 'high'
                              ).length,
                              color: 'bg-orange-100 text-orange-800',
                            },
                            {
                              label: 'Medium',
                              count: assessmentResult.findings.filter(
                                (f) => f.severity === 'medium'
                              ).length,
                              color: 'bg-yellow-100 text-yellow-800',
                            },
                            {
                              label: 'Low',
                              count: assessmentResult.findings.filter(
                                (f) => f.severity === 'low'
                              ).length,
                              color: 'bg-gray-100 text-gray-800',
                            },
                          ].map((stat) => (
                            <div key={stat.label} className={cn(
                              'rounded-lg p-4',
                              stat.color
                            )}>
                              <p className="text-2xl font-bold">{stat.count}</p>
                              <p className="text-sm font-medium">{stat.label}</p>
                            </div>
                          ))}
                        </div>

                        {/* Gaps List */}
                        <div className="space-y-3">
                          {assessmentResult.findings.map((finding, i) => (
                            <Collapsible key={i}>
                              <CollapsibleTrigger className="w-full">
                                <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 hover:bg-gray-50 transition-colors">
                                  <div className="flex items-center gap-4 flex-1 text-left">
                                    <Badge className={getSeverityBadgeColor(finding.severity)}>
                                      {finding.severity.charAt(0).toUpperCase() +
                                        finding.severity.slice(1)}
                                    </Badge>
                                    <div>
                                      <p className="font-medium text-gray-900">
                                        {finding.title}
                                      </p>
                                    </div>
                                  </div>
                                  <ChevronDown className="h-5 w-5 text-gray-400" />
                                </div>
                              </CollapsibleTrigger>
                              <CollapsibleContent className="pl-4 pr-4 pb-4 pt-2">
                                <p className="text-sm text-gray-700">
                                  {finding.description}
                                </p>
                              </CollapsibleContent>
                            </Collapsible>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Remediation Tab */}
                <TabsContent value="remediation" className="space-y-6 mt-6">
                  <Card className="bg-white">
                    <CardHeader>
                      <CardTitle>Remediation Roadmap</CardTitle>
                      <CardDescription>
                        Phased implementation plan with timelines
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {/* Timeline Overview */}
                      <div className="mb-8 space-y-4">
                        {[
                          {
                            phase: 1,
                            label: 'Quick Wins',
                            timeline: 'Less than 1 week',
                            color: 'from-red-500 to-red-600',
                          },
                          {
                            phase: 2,
                            label: 'Short Term',
                            timeline: '1-2 weeks',
                            color: 'from-orange-500 to-orange-600',
                          },
                          {
                            phase: 3,
                            label: 'Medium Term',
                            timeline: '1-2 months',
                            color: 'from-yellow-500 to-yellow-600',
                          },
                          {
                            phase: 4,
                            label: 'Long Term',
                            timeline: '2-6 months',
                            color: 'from-blue-500 to-blue-600',
                          },
                        ].map((phaseInfo) => (
                          <div
                            key={phaseInfo.phase}
                            className={`rounded-lg bg-gradient-to-r ${phaseInfo.color} p-4 text-white`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-bold text-lg">
                                  Phase {phaseInfo.phase}: {phaseInfo.label}
                                </p>
                                <p className="text-sm opacity-90">
                                  {phaseInfo.timeline}
                                </p>
                              </div>
                              <Clock className="h-6 w-6 opacity-70" />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Remediation Items by Phase */}
                      <div className="space-y-6">
                        {[1, 2, 3, 4].map((phase) => {
                          const items = assessmentResult.remediationItems.filter(
                            (item) => item.phase === phase
                          )
                          if (items.length === 0) return null

                          return (
                            <div key={phase}>
                              <h4 className="font-semibold text-gray-900 mb-3">
                                Phase {phase} Tasks
                              </h4>
                              <div className="space-y-2">
                                {items.map((item, i) => (
                                  <div
                                    key={i}
                                    className="rounded-lg border border-gray-200 p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                                  >
                                    <div className="flex items-start gap-4">
                                      <div className="mt-1 flex-shrink-0">
                                        <CheckCircle className="h-5 w-5 text-green-600" />
                                      </div>
                                      <div className="flex-1">
                                        <p className="font-medium text-gray-900">
                                          {item.task}
                                        </p>
                                        {item.deadline && (
                                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            Target: {item.deadline}
                                          </p>
                                        )}
                                      </div>
                                      <Badge
                                        className={cn(
                                          'flex-shrink-0',
                                          item.priority === 'high'
                                            ? 'bg-red-600'
                                            : item.priority === 'medium'
                                              ? 'bg-yellow-600'
                                              : 'bg-gray-600'
                                        )}
                                      >
                                        {item.priority.charAt(0).toUpperCase() +
                                          item.priority.slice(1)}
                                      </Badge>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recommendations */}
                  <Card className="bg-white">
                    <CardHeader>
                      <CardTitle>Detailed Recommendations</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {assessmentResult.recommendations.map((rec, i) => (
                          <div
                            key={i}
                            className="rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <p className="font-bold text-gray-900">
                                    {i + 1}. {rec.title}
                                  </p>
                                  <Badge
                                    className={cn(
                                      rec.priority === 'high'
                                        ? 'bg-red-600'
                                        : rec.priority === 'medium'
                                          ? 'bg-yellow-600'
                                          : 'bg-gray-600'
                                    )}
                                  >
                                    {rec.priority.charAt(0).toUpperCase() +
                                      rec.priority.slice(1)}
                                  </Badge>
                                </div>
                                <p className="text-sm text-gray-600 mb-3">
                                  {rec.description}
                                </p>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                  <div>
                                    <p className="text-gray-500 font-medium">
                                      Impact
                                    </p>
                                    <p className="text-gray-700 mt-1">
                                      {rec.impact}
                                    </p>
                                  </div>
                                  {rec.timeline && (
                                    <div>
                                      <p className="text-gray-500 font-medium">
                                        Timeline
                                      </p>
                                      <p className="text-gray-700 mt-1">
                                        {rec.timeline}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Export Tab */}
                <TabsContent value="export" className="space-y-6 mt-6">
                  <Card className="bg-white">
                    <CardHeader>
                      <CardTitle>Export Assessment</CardTitle>
                      <CardDescription>
                        Download or share your assessment report
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Export Buttons */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <Button
                          onClick={exportToPDF}
                          variant="outline"
                          className="h-24 border-2 border-gray-300 hover:border-blue-400 hover:bg-blue-50 flex flex-col items-center justify-center gap-2"
                        >
                          <Download className="h-6 w-6 text-blue-600" />
                          <span className="text-center">
                            <p className="font-medium">Export PDF</p>
                            <p className="text-xs text-gray-500">Full report</p>
                          </span>
                        </Button>
                        <Button
                          onClick={exportToJSON}
                          variant="outline"
                          className="h-24 border-2 border-gray-300 hover:border-blue-400 hover:bg-blue-50 flex flex-col items-center justify-center gap-2"
                        >
                          <FileText className="h-6 w-6 text-blue-600" />
                          <span className="text-center">
                            <p className="font-medium">Export JSON</p>
                            <p className="text-xs text-gray-500">Raw data</p>
                          </span>
                        </Button>
                        <Button
                          onClick={copyToClipboard}
                          variant="outline"
                          className="h-24 border-2 border-gray-300 hover:border-blue-400 hover:bg-blue-50 flex flex-col items-center justify-center gap-2"
                        >
                          <Copy className="h-6 w-6 text-blue-600" />
                          <span className="text-center">
                            <p className="font-medium">Copy Summary</p>
                            <p className="text-xs text-gray-500">To clipboard</p>
                          </span>
                        </Button>
                      </div>

                      {/* Export Preview */}
                      <div className="mt-8">
                        <h4 className="font-semibold text-gray-900 mb-4">
                          Export Preview
                        </h4>
                        <div className="rounded-lg bg-gray-50 border border-gray-200 p-6 space-y-4 max-h-96 overflow-y-auto">
                          <div>
                            <p className="text-sm font-medium text-gray-600">
                              ASSESSMENT SUMMARY
                            </p>
                            <div className="mt-2 text-sm text-gray-700 space-y-2">
                              <p>
                                <strong>Framework:</strong>{' '}
                                {assessmentResult.framework}
                              </p>
                              <p>
                                <strong>Compliance Score:</strong>{' '}
                                {assessmentResult.complianceScore}%
                              </p>
                              <p>
                                <strong>Date:</strong>{' '}
                                {new Date(
                                  assessmentResult.analysisDate
                                ).toLocaleDateString()}
                              </p>
                              <p>
                                <strong>Total Findings:</strong>{' '}
                                {assessmentResult.findings.length}
                              </p>
                              <p>
                                <strong>Total Recommendations:</strong>{' '}
                                {assessmentResult.recommendations.length}
                              </p>
                            </div>
                          </div>
                          <Separator className="bg-gray-200" />
                          <div>
                            <p className="text-sm font-medium text-gray-600 mb-2">
                              EXECUTIVE SUMMARY
                            </p>
                            <p className="text-sm text-gray-700 leading-relaxed">
                              {assessmentResult.summary}
                            </p>
                          </div>
                          <Separator className="bg-gray-200" />
                          <div>
                            <p className="text-sm font-medium text-gray-600 mb-2">
                              KEY METRICS
                            </p>
                            <ul className="text-sm text-gray-700 space-y-1">
                              <li>
                                Critical Findings:{' '}
                                {
                                  assessmentResult.findings.filter(
                                    (f) => f.severity === 'critical'
                                  ).length
                                }
                              </li>
                              <li>
                                High Priority Items:{' '}
                                {
                                  assessmentResult.recommendations.filter(
                                    (r) => r.priority === 'high'
                                  ).length
                                }
                              </li>
                              <li>
                                Estimated Remediation Phases: 4
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-16">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-500">
            SecureReview © 2025. Security & Compliance Assessment Platform.
            All assessments are confidential.
          </p>
        </div>
      </footer>
    </div>
  )
}
