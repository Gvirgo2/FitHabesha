import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Table } from '../../components/ui/Table'
import { Badge, statusBadge } from '../../components/ui/Badge'
import {
  AdminSourceBadge,
  AsyncState,
  EmptyState,
  ErrorState,
  LoadingState,
  NoticeCard,
} from '../../components/ui/AsyncState'
import { SearchInput } from '../../components/ui/SearchInput'
import { StaffRegistrationModal } from '../../components/admin/StaffRegistrationModal'
import { useAdminMembersList } from '../../hooks/useAdminMembersList'
import { matchesSearchQuery } from '../../utils/records'

export function MembersManagement() {
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const { items, loading, error, source, reload, addLocalMember } = useAdminMembersList()

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase()

    return items.filter((member) =>
      matchesSearchQuery(
        [member.id, member.name, member.email, member.phone, member.uniqueMemberId],
        query
      )
    )
  }, [items, search])


  const handleSuccess = (response) => {
    if (response?.user) {
      addLocalMember(response.user)
    } else {
      reload()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-foreground">Members</h2>
          <p className="text-sm text-muted">
            View registered members from GET /admin/members. {filteredItems.length} member
            {filteredItems.length === 1 ? '' : 's'} found.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <AdminSourceBadge source={source} />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by ID, name, or email..."
            className="w-full sm:w-72"
          />
          <Button className="gap-2 shrink-0" onClick={() => setModalOpen(true)}>
            <Plus className="size-4" />
            Add Member
          </Button>
        </div>
      </div>

      {error && source === 'local' && filteredItems.length > 0 && (
        <NoticeCard>{error}</NoticeCard>
      )}

      <Card padding="sm">
        <AsyncState
          loading={loading}
          error={source === 'local' && filteredItems.length > 0 ? null : error}
          empty={!loading && !error && filteredItems.length === 0}
          onRetry={reload}
          loadingComponent={<LoadingState label="Loading registered members..." />}
          errorComponent={<ErrorState message={error} onRetry={reload} />}
          emptyComponent={
            <EmptyState
              title="No registered members"
              description="Members registered publicly or via admin will appear here when GET /admin/members responds."
            />
          }
        >
          <Table
            data={filteredItems}
            columns={[
              {
                key: 'uniqueMemberId',
                header: 'Member ID',
                className: 'font-mono text-primary font-medium',
              },
              { key: 'name', header: 'Name' },
              { key: 'email', header: 'Email' },
              { key: 'phone', header: 'Phone' },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <Badge variant={statusBadge(row.status)}>{row.status}</Badge>,
              },
              { key: 'joinDate', header: 'Joined' },
            ]}
          />
        </AsyncState>
      </Card>

      <StaffRegistrationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        fixedRole="member"
        title="Register Member"
        description="Creates a member account via POST /admin/register. Admin login required."
        onSuccess={handleSuccess}
      />
    </div>
  )
}
