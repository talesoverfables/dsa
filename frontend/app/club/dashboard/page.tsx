'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-store'
import { AuthGuard } from '@/components/AuthGuard'
import { 
  getClubProfile, 
  getClubMembers, 
  getClubMemberLeaderboard,
  getClubActivityRequests 
} from '@/lib/api'
import Link from 'next/link'

/**
 * Club Dashboard
 * 
 * Shows club profile, member stats, leaderboard preview, and activity requests
 */
export default function ClubDashboard() {
  return (
    <AuthGuard requiredRole="club">
      <ClubDashboardContent />
    </AuthGuard>
  )
}

function ClubDashboardContent() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [members, setMembers] = useState<any[]>([])
  const [leaderboard, setLeaderboard] = useState<any>(null)
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [profileRes, membersRes, leaderboardRes, requestsRes] = await Promise.all([
        getClubProfile(),
        getClubMembers(),
        getClubMemberLeaderboard(),
        getClubActivityRequests()
      ])

      setProfile(profileRes.data.club)
      setMembers(membersRes.data.members || [])
      setLeaderboard(leaderboardRes.data)
      setRequests(requestsRes.data.requests || [])
    } catch (err: any) {
      console.error('Error loading club data:', err)
      setError(err.response?.data?.detail || 'Failed to load club data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-slate-200 dark:border-slate-700" />
            <div className="absolute inset-0 w-12 h-12 rounded-full border-4 border-transparent border-t-orange-500 animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading club dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-orange-500/25">
              <span className="text-white text-2xl font-bold">
                {profile?.code?.charAt(0) || 'C'}
              </span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                {profile?.name || 'Club Dashboard'}
              </h1>
              <p className="text-slate-500 dark:text-slate-400">
                {profile?.focus_area || 'Manage your club and members'}
              </p>
            </div>
          </div>
          
          {/* Category Badge */}
          {profile?.category && (
            <span className={`
              inline-block px-3 py-1 rounded-full text-sm font-medium
              ${profile.category === 'technical' 
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                : profile.category === 'cultural'
                ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                : profile.category === 'social'
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                : profile.category === 'literary'
                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300'
              }
            `}>
              {profile.category.charAt(0).toUpperCase() + profile.category.slice(1)} Club
            </span>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Members */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total Members</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {profile?.member_count || members.length}
                </p>
              </div>
            </div>
          </div>

          {/* Total Activity Points */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total Points</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {leaderboard?.stats?.total_points || profile?.total_member_points || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Average Points */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Avg Points</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {leaderboard?.stats?.average_points || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Completion Rate */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Completion Rate</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">
                  {leaderboard?.stats?.completion_rate || 0}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Top Members Leaderboard */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                🏆 Top Members
              </h2>
              <Link 
                href="/club/members"
                className="text-sm text-orange-600 dark:text-orange-400 hover:underline"
              >
                View all →
              </Link>
            </div>

            {leaderboard?.leaderboard?.length > 0 ? (
              <div className="space-y-3">
                {leaderboard.leaderboard.slice(0, 5).map((member: any, index: number) => (
                  <div 
                    key={member.usn}
                    className={`
                      flex items-center gap-4 p-4 rounded-xl transition-colors
                      ${index === 0 
                        ? 'bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/10 dark:to-amber-900/10 border border-yellow-200 dark:border-yellow-800/30'
                        : index === 1
                        ? 'bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-800/50 dark:to-gray-800/50 border border-slate-200 dark:border-slate-700'
                        : index === 2
                        ? 'bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/10 dark:to-amber-900/10 border border-orange-200 dark:border-orange-800/30'
                        : 'bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700'
                      }
                    `}
                  >
                    {/* Rank */}
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm
                      ${index === 0 
                        ? 'bg-yellow-400 text-yellow-900'
                        : index === 1
                        ? 'bg-slate-300 dark:bg-slate-500 text-slate-700 dark:text-slate-200'
                        : index === 2
                        ? 'bg-orange-400 text-orange-900'
                        : 'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300'
                      }
                    `}>
                      {member.rank}
                    </div>

                    {/* Member Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">
                        {member.name || 'Unknown'}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {member.usn} • {member.club_role?.replace('_', ' ')}
                      </p>
                    </div>

                    {/* Points */}
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-900 dark:text-white">
                        {member.total_points}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">points</p>
                    </div>

                    {/* Completion Badge */}
                    {member.is_complete && (
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                        ✓ 100+
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p>No members with activity points yet</p>
              </div>
            )}
          </div>

          {/* Activity Requests */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                📋 Activity Requests
              </h2>
              <Link 
                href="/club/activities"
                className="text-sm text-orange-600 dark:text-orange-400 hover:underline"
              >
                Request →
              </Link>
            </div>

            {requests.length > 0 ? (
              <div className="space-y-3">
                {requests.slice(0, 5).map((request: any) => (
                  <div 
                    key={request.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 dark:text-white truncate">
                          {request.title}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {request.proposed_points} pts • {request.category || 'Uncategorized'}
                        </p>
                      </div>
                      <span className={`
                        px-2 py-1 rounded-full text-xs font-medium shrink-0
                        ${request.status === 'approved'
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                          : request.status === 'rejected'
                          ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                          : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                        }
                      `}>
                        {request.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p>No activity requests yet</p>
                <Link 
                  href="/club/activities"
                  className="inline-block mt-2 text-sm text-orange-600 dark:text-orange-400 hover:underline"
                >
                  Create your first request →
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Club Description */}
        {profile?.description && (
          <div className="mt-8 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
              About {profile.name}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {profile.description}
            </p>
            {profile.founded_year && (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                Founded: {profile.founded_year}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
