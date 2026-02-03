'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-store'
import { AuthGuard } from '@/components/AuthGuard'
import { getClubMembers, getClubMemberLeaderboard, addClubMember } from '@/lib/api'

/**
 * Club Members Page
 * 
 * Shows all club members with their activity points and allows adding new members
 */
export default function ClubMembersPage() {
  return (
    <AuthGuard requiredRole="club">
      <ClubMembersContent />
    </AuthGuard>
  )
}

function ClubMembersContent() {
  const { user } = useAuth()
  const [members, setMembers] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  
  // Add member modal
  const [showAddModal, setShowAddModal] = useState(false)
  const [newMemberUsn, setNewMemberUsn] = useState('')
  const [newMemberRole, setNewMemberRole] = useState('member')
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [membersRes, leaderboardRes] = await Promise.all([
        getClubMembers(),
        getClubMemberLeaderboard()
      ])

      setMembers(membersRes.data.members || [])
      setStats(leaderboardRes.data.stats)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load members')
    } finally {
      setLoading(false)
    }
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMemberUsn.trim()) {
      setAddError('Please enter a USN')
      return
    }

    setAdding(true)
    setAddError('')

    try {
      await addClubMember(newMemberUsn.trim().toUpperCase(), newMemberRole)
      setNewMemberUsn('')
      setNewMemberRole('member')
      setShowAddModal(false)
      await fetchData()
    } catch (err: any) {
      setAddError(err.response?.data?.detail || 'Failed to add member')
    } finally {
      setAdding(false)
    }
  }

  // Filter and search members
  const filteredMembers = members.filter(member => {
    // Filter by status
    if (filter === 'active' && !member.is_active) return false
    if (filter === 'completed' && !member.is_complete) return false
    if (filter === 'leadership' && !['president', 'vice_president', 'secretary', 'treasurer', 'coordinator'].includes(member.club_role)) return false
    
    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        member.name?.toLowerCase().includes(query) ||
        member.usn?.toLowerCase().includes(query) ||
        member.club_role?.toLowerCase().includes(query)
      )
    }
    
    return true
  })

  // Sort by role priority then by points
  const roleOrder: Record<string, number> = {
    president: 0,
    vice_president: 1,
    secretary: 2,
    treasurer: 3,
    coordinator: 4,
    core_team: 5,
    member: 6
  }
  
  const sortedMembers = [...filteredMembers].sort((a, b) => {
    const roleA = roleOrder[a.club_role] ?? 99
    const roleB = roleOrder[b.club_role] ?? 99
    if (roleA !== roleB) return roleA - roleB
    return (b.activity_points || 0) - (a.activity_points || 0)
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-slate-200 dark:border-slate-700" />
            <div className="absolute inset-0 w-12 h-12 rounded-full border-4 border-transparent border-t-orange-500 animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading members...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              👥 Club Members
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              {members.length} total members • {stats?.members_completed || 0} completed AICTE points
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-semibold rounded-xl shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Member
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50">
            <p className="text-sm font-medium text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Stats Bar */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">Total Points</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.total_points}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">Average</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.average_points}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">Completed</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.members_completed}</p>
            </div>
            <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">Completion Rate</p>
              <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.completion_rate}%</p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search by name, USN, or role..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 flex-wrap">
              {[
                { key: 'all', label: 'All' },
                { key: 'active', label: 'Active' },
                { key: 'leadership', label: 'Leadership' },
                { key: 'completed', label: 'Completed 100+' }
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    filter === key
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Members Table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          {sortedMembers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-800/50">
                  <tr>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">#</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Member</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">USN</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Role</th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Department</th>
                    <th className="text-right px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Points</th>
                    <th className="text-center px-6 py-4 text-sm font-semibold text-slate-700 dark:text-slate-300">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {sortedMembers.map((member, index) => (
                    <tr 
                      key={member.usn}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-slate-900 dark:text-white">
                          {member.name || 'Unknown'}
                        </p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {member.email}
                        </p>
                      </td>
                      <td className="px-6 py-4 font-mono text-sm text-slate-600 dark:text-slate-300">
                        {member.usn}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`
                          inline-block px-2 py-1 rounded-lg text-xs font-medium capitalize
                          ${member.club_role === 'president'
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'
                            : member.club_role === 'vice_president' || member.club_role === 'secretary' || member.club_role === 'treasurer'
                            ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
                            : member.club_role === 'coordinator' || member.club_role === 'core_team'
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }
                        `}>
                          {member.club_role?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">
                        {member.department || '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-lg font-bold text-slate-900 dark:text-white">
                          {member.activity_points || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {member.is_complete ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Completed
                          </span>
                        ) : member.is_active ? (
                          <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                            Active
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                            Inactive
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 dark:text-slate-400">
              <svg className="w-12 h-12 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p>No members found matching your criteria</p>
            </div>
          )}
        </div>

        {/* Add Member Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-md w-full p-6 animate-fade-in">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                Add New Member
              </h3>

              {addError && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50">
                  <p className="text-sm text-red-700 dark:text-red-300">{addError}</p>
                </div>
              )}

              <form onSubmit={handleAddMember} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Student USN
                  </label>
                  <input
                    type="text"
                    value={newMemberUsn}
                    onChange={(e) => setNewMemberUsn(e.target.value)}
                    placeholder="e.g., 1RV21CS001"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-900 dark:text-white uppercase"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Role
                  </label>
                  <select
                    value={newMemberRole}
                    onChange={(e) => setNewMemberRole(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-900 dark:text-white"
                  >
                    <option value="member">Member</option>
                    <option value="core_team">Core Team</option>
                    <option value="coordinator">Coordinator</option>
                    <option value="treasurer">Treasurer</option>
                    <option value="secretary">Secretary</option>
                    <option value="vice_president">Vice President</option>
                    <option value="president">President</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false)
                      setAddError('')
                    }}
                    className="flex-1 px-4 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={adding}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 disabled:from-slate-400 disabled:to-slate-400 text-white font-semibold rounded-xl transition-all duration-200"
                  >
                    {adding ? 'Adding...' : 'Add Member'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
