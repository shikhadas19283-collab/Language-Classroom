import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import type { DocumentData, QuerySnapshot } from 'firebase/firestore';
import {
  BookOpen,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
  Check,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { db } from '../firebase';
import { useApp } from '../lib/AppContext';
import SiteEditor from './SiteEditor';

type FirestoreItem = DocumentData & { id: string };
type Role = 'host' | 'teacher' | 'student';
type DashboardTab = 'overview' | 'groups' | 'notices' | 'enrollments' | 'people' | 'site';

interface FirebaseDashboardProps {
  onGoPublic: () => void;
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function timestampValue(value: unknown): number {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const toDate = value.toDate;
    if (typeof toDate === 'function') return toDate().getTime();
  }
  if (typeof value === 'string') return new Date(value).getTime();
  return 0;
}

function displayDate(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const toDate = value.toDate;
    if (typeof toDate === 'function') return toDate().toLocaleDateString();
  }
  if (typeof value === 'string') return new Date(value).toLocaleDateString();
  return 'Recently';
}

function readSnapshot(snapshot: QuerySnapshot<DocumentData>): FirestoreItem[] {
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

function groupLabel(group: FirestoreItem): string {
  return asText(group.name) || asText(group.title) || 'Study group';
}

function noticeBody(notice: FirestoreItem): string {
  return asText(notice.body) || asText(notice.content) || asText(notice.description);
}

function contactPhone(value: string): string {
  const digits = value.replace(/[^0-9]/g, '');
  return digits.startsWith('0') ? `880${digits.slice(1)}` : digits;
}

function RoleBadge({ role }: { role: Role }) {
  const styles: Record<Role, string> = {
    host: 'bg-amber-100 text-amber-800',
    teacher: 'bg-blue-100 text-blue-800',
    student: 'bg-emerald-100 text-emerald-800',
  };
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${styles[role]}`}>{role}</span>;
}

export default function FirebaseDashboard({ onGoPublic }: FirebaseDashboardProps) {
  const { user, role: viewerRole, signOut } = useApp();
  const role: Role = viewerRole === 'host' || viewerRole === 'teacher' ? viewerRole : 'student';
  const [tab, setTab] = useState<DashboardTab>('overview');
  const [groups, setGroups] = useState<FirestoreItem[]>([]);
  const [notices, setNotices] = useState<FirestoreItem[]>([]);
  const [users, setUsers] = useState<FirestoreItem[]>([]);
  const [enrollments, setEnrollments] = useState<FirestoreItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [showNoticeForm, setShowNoticeForm] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupTeacher, setGroupTeacher] = useState('');
  const [groupStudents, setGroupStudents] = useState('');
  const [noticeGroup, setNoticeGroup] = useState('');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeText, setNoticeText] = useState('');
  const [noticeMaterial, setNoticeMaterial] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const unsubscribeGroups = onSnapshot(
      collection(db, 'study_groups'),
      (snapshot) => {
        setGroups(readSnapshot(snapshot));
        setLoading(false);
      },
      () => {
        setError('Study groups could not be loaded. Check your Firestore permissions.');
        setLoading(false);
      }
    );
    const unsubscribeNotices = onSnapshot(
      collection(db, 'group_notices'),
      (snapshot) => setNotices(readSnapshot(snapshot)),
      () => setError('Group notices could not be loaded. Check your Firestore permissions.')
    );

    let unsubscribeEnrollments: () => void = () => {};
    if (role === 'host' || role === 'teacher') {
      unsubscribeEnrollments = onSnapshot(
        collection(db, 'enrollments'),
        (snapshot) => setEnrollments(readSnapshot(snapshot)),
        () => setError('Enrollment requests could not be loaded. Check your Firestore permissions.')
      );
    }

    let unsubscribeUsers: () => void = () => {};
    if (role === 'host') {
      unsubscribeUsers = onSnapshot(
        collection(db, 'users'),
        (snapshot) => setUsers(readSnapshot(snapshot)),
        () => setError('User management is not available with the current Firestore permissions.')
      );
    }

    return () => {
      unsubscribeGroups();
      unsubscribeNotices();
      unsubscribeEnrollments();
      unsubscribeUsers();
    };
  }, [role]);

  const visibleGroups = useMemo(() => {
    if (role === 'host') return groups;
    return groups.filter((group) => {
      const teacherIds = asStringList(group.teacherIds);
      const studentIds = asStringList(group.studentIds);
      const memberIds = asStringList(group.memberIds);
      const teacherMatch =
        role === 'teacher' &&
        (teacherIds.includes(user?.uid ?? '') ||
          asText(group.teacherId) === user?.uid ||
          asText(group.teacherEmail).toLowerCase() === (user?.email ?? '').toLowerCase());
      const studentMatch = role === 'student' &&
        (studentIds.includes(user?.uid ?? '') || memberIds.includes(user?.uid ?? ''));
      return teacherMatch || studentMatch;
    });
  }, [groups, role, user?.email, user?.uid]);

  const visibleGroupIds = useMemo(() => new Set(visibleGroups.map((group) => group.id)), [visibleGroups]);
  const visibleNotices = useMemo(() => {
    if (role === 'host') return notices;
    return notices.filter((notice) => {
      const groupId = asText(notice.groupId);
      return !groupId || visibleGroupIds.has(groupId);
    });
  }, [notices, role, visibleGroupIds]);
  const teachers = users.filter((item) => item.role === 'teacher');
  const students = users.filter((item) => item.role === 'student');
  const sortedEnrollments = useMemo(
    () => [...enrollments].sort((a, b) => timestampValue(b.createdAt) - timestampValue(a.createdAt)),
    [enrollments]
  );

  const createGroup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!groupName.trim() || !user) return;
    setSaving(true);
    setError(null);
    try {
      const studentIds = groupStudents.split(',').map((item) => item.trim()).filter(Boolean);
      const teacher = users.find((item) => item.id === groupTeacher);
      await addDoc(collection(db, 'study_groups'), {
        name: groupName.trim(),
        title: groupName.trim(),
        description: groupDescription.trim(),
        teacherIds: teacher ? [teacher.id] : [],
        teacherId: teacher?.id ?? '',
        teacherEmail: asText(teacher?.email),
        studentIds,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setGroupName('');
      setGroupDescription('');
      setGroupTeacher('');
      setGroupStudents('');
      setShowGroupForm(false);
    } catch {
      setError('The study group could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const createNotice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!noticeTitle.trim() || !noticeText.trim() || !user) return;
    setSaving(true);
    setError(null);
    try {
      await addDoc(collection(db, 'group_notices'), {
        groupId: noticeGroup,
        title: noticeTitle.trim(),
        body: noticeText.trim(),
        content: noticeText.trim(),
        materialUrl: noticeMaterial.trim(),
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setNoticeTitle('');
      setNoticeText('');
      setNoticeMaterial('');
      setNoticeGroup('');
      setShowNoticeForm(false);
    } catch {
      setError('The notice could not be published.');
    } finally {
      setSaving(false);
    }
  };

  const changeRole = async (person: FirestoreItem, nextRole: Role) => {
    try {
      await updateDoc(doc(db, 'users', person.id), { role: nextRole, updatedAt: serverTimestamp() });
    } catch {
      setError('The user role could not be updated.');
    }
  };

  const removeGroup = async (group: FirestoreItem) => {
    if (!window.confirm(`Delete ${groupLabel(group)}?`)) return;
    try {
      await deleteDoc(doc(db, 'study_groups', group.id));
    } catch {
      setError('The study group could not be deleted.');
    }
  };

  const removeNotice = async (notice: FirestoreItem) => {
    try {
      await deleteDoc(doc(db, 'group_notices', notice.id));
    } catch {
      setError('The notice could not be deleted.');
    }
  };

  const updateEnrollment = async (enrollment: FirestoreItem, status: 'approved' | 'rejected') => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'enrollments', enrollment.id), {
        status,
        reviewedAt: serverTimestamp(),
        reviewedBy: user.uid,
      });
    } catch {
      setError('The enrollment status could not be updated.');
    }
  };

  const tabs: { key: DashboardTab; label: string; icon: typeof LayoutDashboard }[] = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'groups', label: 'Study Groups', icon: BookOpen },
    { key: 'notices', label: 'Group Notices', icon: FileText },
  ];
  if (role === 'host' || role === 'teacher') tabs.push({ key: 'enrollments', label: 'Enrollments', icon: ClipboardList });
  if (role === 'host') {
    tabs.push({ key: 'people', label: 'People & Roles', icon: Users });
    tabs.push({ key: 'site', label: 'Site Editor', icon: FileText });
  }

  return (
    <div className="min-h-[75vh] bg-slate-100">
      <div className="bg-[#1a2f63] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-1.5">
              <img src="/logo.png" alt="Language Classroom" className="h-10 w-10 rounded-lg object-contain" />
            </div>
            <div>
              <p className="text-lg font-extrabold">Learning Dashboard</p>
              <div className="mt-1 flex items-center gap-2 text-sm text-blue-100">
                <span>{user?.displayName || user?.email}</span>
                <RoleBadge role={role} />
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={onGoPublic} className="rounded-lg bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20">
              Public Site
            </button>
            <button onClick={() => void signOut()} className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                tab === key ? 'bg-[#294898] text-white shadow' : 'border border-slate-200 bg-white text-slate-600 hover:bg-blue-50'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
        {loading ? <p className="py-16 text-center text-slate-500">Loading your dashboard...</p> : (
          <>
            {tab === 'overview' && (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><BookOpen className="h-6 w-6 text-[#294898]" /><p className="mt-4 text-3xl font-extrabold text-slate-900">{visibleGroups.length}</p><p className="mt-1 text-sm text-slate-500">Groups available to you</p></div>
                <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><FileText className="h-6 w-6 text-[#294898]" /><p className="mt-4 text-3xl font-extrabold text-slate-900">{visibleNotices.length}</p><p className="mt-1 text-sm text-slate-500">Notices and updates</p></div>
                <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><GraduationCap className="h-6 w-6 text-[#294898]" /><p className="mt-4 text-lg font-extrabold capitalize text-slate-900">{role} access</p><p className="mt-1 text-sm text-slate-500">Your current learning permissions</p></div>
              </div>
            )}

            {tab === 'groups' && (
              <section className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="text-2xl font-extrabold text-slate-900">{role === 'student' ? 'Joined Groups' : 'Assigned Study Groups'}</h2><p className="mt-1 text-sm text-slate-500">{role === 'student' ? 'Open a group to find its notices and learning materials.' : 'Manage the groups connected to your teaching work.'}</p></div>
                  {role === 'host' && <button onClick={() => setShowGroupForm(true)} className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-green-700"><Plus className="h-4 w-4" /> Add group</button>}
                </div>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {visibleGroups.map((group) => {
                    const groupNotices = visibleNotices.filter((notice) => asText(notice.groupId) === group.id);
                    const materials = asStringList(group.materials);
                    return <article key={group.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                      <div className="flex items-start justify-between gap-3"><div><h3 className="text-lg font-extrabold text-slate-900">{groupLabel(group)}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{asText(group.description) || 'Learning group information will appear here.'}</p></div>{role === 'host' && <button onClick={() => void removeGroup(group)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label="Delete group"><Trash2 className="h-4 w-4" /></button>}</div>
                      <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-500"><span className="rounded-full bg-slate-100 px-3 py-1">{groupNotices.length} notices</span><span className="rounded-full bg-slate-100 px-3 py-1">{asStringList(group.studentIds).length} students</span></div>
                      {materials.length > 0 && <div className="mt-4 border-t border-slate-100 pt-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Learning materials</p><div className="mt-2 space-y-1">{materials.map((material) => <a key={material} href={material} target="_blank" rel="noopener noreferrer" className="block truncate text-sm font-semibold text-[#294898] hover:underline">{material}</a>)}</div></div>}
                    </article>;
                  })}
                </div>
                {visibleGroups.length === 0 && <div className="mt-5 rounded-2xl bg-white p-10 text-center text-sm text-slate-500 ring-1 ring-slate-200">No groups are connected to this account yet.</div>}
              </section>
            )}

            {tab === 'notices' && (
              <section className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-extrabold text-slate-900">Group Notices</h2><p className="mt-1 text-sm text-slate-500">Important announcements and learning updates.</p></div>{(role === 'host' || role === 'teacher') && <button onClick={() => setShowNoticeForm(true)} className="flex items-center gap-2 rounded-xl bg-[#294898] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1d3570]"><Plus className="h-4 w-4" /> Post notice</button>}</div>
                <div className="mt-5 space-y-4">{visibleNotices.map((notice) => <article key={notice.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-[#294898]">{visibleGroups.find((group) => group.id === asText(notice.groupId)) ? groupLabel(visibleGroups.find((group) => group.id === asText(notice.groupId)) as FirestoreItem) : 'General notice'}</p><h3 className="mt-1 text-lg font-extrabold text-slate-900">{asText(notice.title) || 'Untitled notice'}</h3></div>{role === 'host' && <button onClick={() => void removeNotice(notice)} className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label="Delete notice"><Trash2 className="h-4 w-4" /></button>}</div><p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">{noticeBody(notice)}</p>{asText(notice.materialUrl) && <a href={asText(notice.materialUrl)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex text-sm font-bold text-[#294898] hover:underline">Open learning material ↗</a>}<p className="mt-4 text-xs text-slate-400">{displayDate(notice.createdAt)}</p></article>)}</div>
                {visibleNotices.length === 0 && <div className="mt-5 rounded-2xl bg-white p-10 text-center text-sm text-slate-500 ring-1 ring-slate-200">No notices have been posted yet.</div>}
              </section>
            )}

            {tab === 'enrollments' && (role === 'host' || role === 'teacher') && (
              <section className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="text-2xl font-extrabold text-slate-900">Enrollment Requests</h2><p className="mt-1 text-sm text-slate-500">New course requests appear here as soon as students submit the form.</p></div>
                  <span className="rounded-full bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-800">{sortedEnrollments.filter((item) => asText(item.status) === 'pending').length} pending</span>
                </div>
                <div className="mt-5 space-y-4">
                  {sortedEnrollments.map((enrollment) => {
                    const status = asText(enrollment.status) || 'pending';
                    const studentName = asText(enrollment.studentName) || asText(enrollment.name) || 'Unnamed student';
                    const phone = asText(enrollment.phone) || asText(enrollment.studentPhone);
                    const courseName = asText(enrollment.courseName) || asText(enrollment.courseTitle) || 'Course request';
                    const statusStyles: Record<string, string> = { pending: 'bg-amber-100 text-amber-800', approved: 'bg-emerald-100 text-emerald-800', rejected: 'bg-red-100 text-red-700' };
                    return <article key={enrollment.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-extrabold text-slate-900">{studentName}</h3><span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${statusStyles[status] || 'bg-slate-100 text-slate-700'}`}>{status}</span></div><p className="mt-1 text-sm font-semibold text-[#294898]">{courseName} · ৳{Number(enrollment.courseFee || 0).toLocaleString('en-BD')}</p><div className="mt-3 grid gap-1 text-sm text-slate-600 sm:grid-cols-2"><span><strong className="text-slate-500">Phone:</strong> {phone || 'Not provided'}</span><span><strong className="text-slate-500">Email:</strong> {asText(enrollment.email) || 'Not provided'}</span><span><strong className="text-slate-500">Submitted:</strong> {displayDate(enrollment.createdAt)}</span></div>{asText(enrollment.note) && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-600"><strong className="text-slate-700">Note:</strong> {asText(enrollment.note)}</p>}</div><div className="flex shrink-0 flex-wrap gap-2 lg:max-w-[250px] lg:justify-end"><a href={`https://wa.me/${contactPhone(phone)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-bold text-white hover:bg-green-700"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a><a href={`tel:${phone}`} className="flex items-center gap-1.5 rounded-lg bg-slate-700 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"><Phone className="h-3.5 w-3.5" /> Call</a>{status === 'pending' && <><button onClick={() => void updateEnrollment(enrollment, 'approved')} className="flex items-center gap-1.5 rounded-lg bg-[#294898] px-3 py-2 text-xs font-bold text-white hover:bg-[#1d3570]"><Check className="h-3.5 w-3.5" /> Approve</button><button onClick={() => void updateEnrollment(enrollment, 'rejected')} className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700"><X className="h-3.5 w-3.5" /> Reject</button></>}</div></div></article>;
                  })}
                </div>
                {sortedEnrollments.length === 0 && <div className="mt-5 rounded-2xl bg-white p-10 text-center text-sm text-slate-500 ring-1 ring-slate-200">No enrollment requests yet.</div>}
              </section>
            )}

            {tab === 'site' && role === 'host' && <SiteEditor />}

            {tab === 'people' && role === 'host' && <section className="mt-6"><div className="flex items-center gap-3"><ShieldCheck className="h-7 w-7 text-[#294898]" /><div><h2 className="text-2xl font-extrabold text-slate-900">People & Roles</h2><p className="mt-1 text-sm text-slate-500">Manage who can teach and who can access student learning areas.</p></div></div><div className="mt-5 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200"><div className="divide-y divide-slate-100">{users.map((person) => { const personRole: Role = person.role === 'host' || person.role === 'teacher' ? person.role : 'student'; return <div key={person.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><p className="font-bold text-slate-900">{asText(person.displayName) || asText(person.email) || 'Unnamed user'}</p><p className="text-xs text-slate-500">{asText(person.email)}</p></div><div className="flex items-center gap-2"><RoleBadge role={personRole} /><select value={personRole} onChange={(event) => void changeRole(person, event.target.value as Role)} disabled={person.id === user?.uid} className="rounded-lg border border-slate-300 px-2.5 py-2 text-sm font-semibold text-slate-700"><option value="student">Student</option><option value="teacher">Teacher</option><option value="host">Host</option></select></div></div>; })}</div>{users.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No user profiles are available yet.</p>}</div><div className="mt-5 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200"><p className="text-sm font-bold text-slate-500">Teachers</p><p className="mt-2 text-3xl font-extrabold text-slate-900">{teachers.length}</p></div><div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200"><p className="text-sm font-bold text-slate-500">Students</p><p className="mt-2 text-3xl font-extrabold text-slate-900">{students.length}</p></div></div></section>}
          </>
        )}
      </div>

      {showGroupForm && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setShowGroupForm(false)}><form onSubmit={createGroup} onClick={(event) => event.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><h3 className="text-xl font-extrabold text-slate-900">Create study group</h3><button type="button" onClick={() => setShowGroupForm(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button></div><div className="mt-5 space-y-3"><input required value={groupName} onChange={(event) => setGroupName(event.target.value)} placeholder="Group name" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898]" /><textarea value={groupDescription} onChange={(event) => setGroupDescription(event.target.value)} placeholder="Description" rows={3} className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898]" /><select value={groupTeacher} onChange={(event) => setGroupTeacher(event.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898]"><option value="">Assign a teacher later</option>{teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{asText(teacher.displayName) || asText(teacher.email)}</option>)}</select><input value={groupStudents} onChange={(event) => setGroupStudents(event.target.value)} placeholder="Student IDs, separated by commas" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898]" /></div><button disabled={saving} className="mt-5 w-full rounded-xl bg-[#294898] py-3 font-bold text-white hover:bg-[#1d3570] disabled:opacity-60">{saving ? 'Saving...' : 'Create group'}</button></form></div>}

      {showNoticeForm && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setShowNoticeForm(false)}><form onSubmit={createNotice} onClick={(event) => event.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><h3 className="text-xl font-extrabold text-slate-900">Post group notice</h3><button type="button" onClick={() => setShowNoticeForm(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button></div><div className="mt-5 space-y-3"><select value={noticeGroup} onChange={(event) => setNoticeGroup(event.target.value)} className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898]"><option value="">General notice</option>{visibleGroups.map((group) => <option key={group.id} value={group.id}>{groupLabel(group)}</option>)}</select><input required value={noticeTitle} onChange={(event) => setNoticeTitle(event.target.value)} placeholder="Notice title" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898]" /><textarea required value={noticeText} onChange={(event) => setNoticeText(event.target.value)} placeholder="Notice details" rows={4} className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898]" /><input value={noticeMaterial} onChange={(event) => setNoticeMaterial(event.target.value)} placeholder="Learning material link (optional)" type="url" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898]" /></div><button disabled={saving} className="mt-5 w-full rounded-xl bg-[#294898] py-3 font-bold text-white hover:bg-[#1d3570] disabled:opacity-60">{saving ? 'Publishing...' : 'Publish notice'}</button></form></div>}
    </div>
  );
}
