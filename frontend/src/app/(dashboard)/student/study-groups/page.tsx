"use client"

import { useState, useEffect } from 'react'
import GroupMatchCard from '@/components/study-groups/GroupMatchCard'
import { Plus, Search, Users, Loader2, Sparkles } from 'lucide-react'
import PageHeader from '@/components/ui/PageHeader'
import GlassCard from '@/components/ui/GlassCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function StudyGroupsPage() {
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'my_groups' | 'find_group'>('find_group')
  const [searchQuery, setSearchQuery] = useState('')
  const [joiningId, setJoiningId] = useState<string | null>(null)
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newGroup, setNewGroup] = useState({ courseId: '', title: '', tags: '' })
  const [creating, setCreating] = useState(false)

  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/study-groups')
      const data = await res.json()
      setGroups(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [])

  const handleJoin = async (id: string) => {
    setJoiningId(id)
    try {
      await fetch(`/api/study-groups/${id}/join`, { method: 'POST' })
      fetchGroups()
      setActiveTab('my_groups')
    } catch (err) {
      console.error(err)
    } finally {
      setJoiningId(null)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    const tagsArray = newGroup.tags.split(',').map(t => t.trim()).filter(Boolean)
    try {
      await fetch('/api/study-groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newGroup, tags: tagsArray }),
      })
      setIsModalOpen(false)
      setNewGroup({ courseId: '', title: '', tags: '' })
      fetchGroups()
      setActiveTab('my_groups')
    } catch (err) {
      console.error(err)
    } finally {
      setCreating(false)
    }
  }

  const myGroups = groups.filter(g => g.isMember)
  const discoverGroups = groups.filter(g => !g.isMember && g.title.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <PageHeader 
          overline="COLLABORATION" 
          title="Study Groups" 
          className="mb-0"
        />
        
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary px-6 py-3 flex items-center gap-2 shadow-lg"
        >
          <Plus size={20} />
          Create Group
        </button>
      </div>

      <div className="flex gap-2 bg-white/5 backdrop-blur-md p-1.5 rounded-[var(--r-xl)] border border-white/10 w-fit">
        <button
          onClick={() => setActiveTab('find_group')}
          className={cn(
            "px-8 py-2.5 rounded-[var(--r-lg)] font-[700] text-[14px] transition-all duration-300",
            activeTab === 'find_group' 
              ? "bg-white/10 text-[var(--text-heading)] shadow-sm" 
              : "text-[var(--text-secondary)] hover:bg-white/5"
          )}
        >
          Find a Group
        </button>
        <button
          onClick={() => setActiveTab('my_groups')}
          className={cn(
            "px-8 py-2.5 rounded-[var(--r-lg)] font-[700] text-[14px] transition-all duration-300 flex items-center gap-2",
            activeTab === 'my_groups' 
              ? "bg-white/10 text-[var(--text-heading)] shadow-sm" 
              : "text-[var(--text-secondary)] hover:bg-white/5"
          )}
        >
          My Groups 
          <Badge variant="indigo" className="py-0 px-1.5 text-[10px]">{myGroups.length}</Badge>
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <GlassCard key={i} className="h-64 animate-pulse opacity-50" />
          ))}
        </div>
      ) : activeTab === 'find_group' ? (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="relative max-w-md fu fu-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={20} />
            <input
              type="text"
              placeholder="Search by topic..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input-glass pl-12 h-[52px]"
            />
          </div>
          
          {discoverGroups.length === 0 ? (
            <GlassCard className="p-20 text-center fu fu-2">
              <Users size={48} className="mx-auto text-[var(--text-muted)] opacity-20 mb-4" />
              <h3 className="text-[18px] font-[700] text-[var(--text-heading)] mb-2">No groups found</h3>
              <p className="text-[14px] text-[var(--text-secondary)] font-medium">Try adjusting your search or create a new group.</p>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {discoverGroups.map((group, i) => (
                <div key={group.id} className="fu fu-stagger" style={{ animationDelay: `${i * 50}ms` }}>
                  <GroupMatchCard 
                    group={group} 
                    onJoin={handleJoin} 
                    isJoining={joiningId === group.id} 
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in duration-500">
          {myGroups.length === 0 ? (
            <GlassCard className="p-20 text-center fu fu-2">
              <Sparkles size={48} className="mx-auto text-[var(--text-muted)] opacity-20 mb-4" />
              <h3 className="text-[18px] font-[700] text-[var(--text-heading)] mb-2">You haven't joined any groups yet</h3>
              <p className="text-[14px] text-[var(--text-secondary)] mb-6 font-medium">Find a group to start collaborating with your peers.</p>
              <button
                onClick={() => setActiveTab('find_group')}
                className="btn-ghost px-6 py-2.5 font-[700] border-white/10"
              >
                Browse Groups
              </button>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {myGroups.map((group, i) => (
                <div key={group.id} className="fu fu-stagger" style={{ animationDelay: `${i * 50}ms` }}>
                  <GroupMatchCard group={group} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[rgba(15,10,40,0.15)] backdrop-blur-[4px] animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)} />
          <GlassCard className="relative w-full max-w-md p-10 animate-in zoom-in-95 duration-200">
            <h2 className="text-[24px] font-[700] text-[var(--text-heading)] font-[var(--font-display)] mb-8">Start a Study Group</h2>
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Course Code</label>
                <input
                  type="text"
                  required
                  value={newGroup.courseId}
                  onChange={e => setNewGroup({...newGroup, courseId: e.target.value})}
                  placeholder="e.g. CS101"
                  className="input-glass"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Group Title</label>
                <input
                  type="text"
                  required
                  value={newGroup.title}
                  onChange={e => setNewGroup({...newGroup, title: e.target.value})}
                  placeholder="e.g. Midterm Prep Squad"
                  className="input-glass"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[13px] font-[700] text-[var(--text-secondary)] ml-1 uppercase tracking-wider">Tags (comma separated)</label>
                <input
                  type="text"
                  value={newGroup.tags}
                  onChange={e => setNewGroup({...newGroup, tags: e.target.value})}
                  placeholder="e.g. java, algorithms, casual"
                  className="input-glass"
                />
              </div>
              
              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 btn-ghost py-3 font-[700]">Cancel</button>
                <button type="submit" disabled={creating} className="flex-2 btn-primary py-3 font-[700]">
                  {creating ? <Loader2 className="animate-spin mx-auto" size={20} /> : 'Create Group'}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  )
}

