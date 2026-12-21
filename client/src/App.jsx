import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  Award,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Compass,
  GraduationCap,
  Heart,
  LayoutDashboard,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  apiRequest,
  clearToken,
  getCurrentUser,
  getToken,
  loginUser,
  registerUser,
  setToken,
} from './api.js';

const EMPTY_STATS = { totalActive: 0, closingSoon: 0, byCategory: [] };
const NAV_ITEMS = [
  { id: 'home', label: 'Overview', icon: LayoutDashboard },
  { id: 'matcher', label: 'Eligibility matcher', icon: Compass },
  { id: 'saved', label: 'Saved matches', icon: Bookmark },
  { id: 'admin', label: 'Admin panel', icon: ShieldCheck },
];

const PROFILE_FIELDS = [
  { name: 'studentName', label: 'Your name', kind: 'text', placeholder: 'e.g. Ananya Sharma', required: true },
  { name: 'annualFamilyIncome', label: 'Annual family income (INR)', kind: 'number', placeholder: 'e.g. 350000', required: true },
  { name: 'class12Percentage', label: 'Class 12 percentage', kind: 'number', placeholder: 'e.g. 82' },
  { name: 'undergraduatePercentage', label: 'Undergraduate percentage', kind: 'number', placeholder: 'e.g. 75' },
  { name: 'class10Percentage', label: 'Class 10 percentage', kind: 'number', placeholder: 'e.g. 70' },
  { name: 'disabilityPercentage', label: 'Disability percentage', kind: 'number', placeholder: 'Optional' },
  { name: 'category', label: 'Social category', kind: 'select', options: ['General', 'EWS', 'OBC', 'SC', 'ST'], required: true },
  { name: 'state', label: 'State / UT', kind: 'text', placeholder: 'e.g. Maharashtra', required: true },
  { name: 'citizenship', label: 'Citizenship', kind: 'select', options: ['Indian', 'Other'], defaultValue: 'Indian', required: true },
  { name: 'courseLevel', label: 'Education level', kind: 'select', options: ['School', 'Diploma', 'Undergraduate', 'Postgraduate', 'Doctoral'], required: true },
  { name: 'course', label: 'Course / subject', kind: 'select', options: ['BSc Physics', 'BSc Chemistry', 'BSc Mathematics', 'BS Natural Sciences', 'Engineering', 'Other'] },
  { name: 'gender', label: 'Gender', kind: 'select', options: ['Female', 'Male', 'Non-binary', 'Prefer not to say'], required: true },
  { name: 'schoolType', label: 'School type', kind: 'select', options: ['Government', 'GovernmentAided', 'PrivateUnaided', 'Residential'] },
];

const SCHOLARSHIP_FIELDS = [
  { name: 'title', label: 'Scholarship title', type: 'text', required: true },
  { name: 'provider', label: 'Provider', type: 'text', required: true },
  { name: 'description', label: 'Description', type: 'textarea', required: true },
  { name: 'amount', label: 'Award amount (INR)', type: 'number', required: true },
  { name: 'category', label: 'Category', type: 'text', required: true },
  { name: 'deadline', label: 'Application deadline', type: 'date', required: true },
  { name: 'applicationUrl', label: 'Application URL', type: 'url', required: true },
];

function formatCurrency(value, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return 'No deadline listed';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Deadline unavailable';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function daysUntil(value) {
  if (!value) return null;
  const deadline = new Date(value);
  if (Number.isNaN(deadline.getTime())) return null;
  return Math.ceil((deadline.getTime() - Date.now()) / 86400000);
}

function useRemoteData(path, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData(await apiRequest(path));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { refresh(); }, [refresh]);
  return { data, loading, error, refresh };
}

function App() {
  const [page, setPage] = useState('home');
  const [category, setCategory] = useState('');
  const [closingSoon, setClosingSoon] = useState(false);
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      setAuthReady(true);
      return;
    }
    getCurrentUser()
      .then((data) => setUser(data.user))
      .catch(() => {
        clearToken();
        setUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  const handleAuth = useCallback((token, authedUser) => {
    setToken(token);
    setUser(authedUser);
  }, []);

  const handleLogout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const { data: statsData, loading: statsLoading, error: statsError } = useRemoteData('/scholarships/stats', []);
  const scholarshipPath = useMemo(() => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (closingSoon) params.set('closingSoon', 'true');
    const suffix = params.toString();
    return `/scholarships${suffix ? `?${suffix}` : ''}`;
  }, [category, closingSoon, refreshKey]);
  const {
    data: scholarshipData,
    loading: scholarshipsLoading,
    error: scholarshipsError,
    refresh: refreshScholarships,
  } = useRemoteData(scholarshipPath, [scholarshipPath]);
  const stats = statsData || EMPTY_STATS;
  const scholarships = Array.isArray(scholarshipData) ? scholarshipData : [];

  const handleMutation = useCallback(async (action) => {
    await action();
    setRefreshKey((key) => key + 1);
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage('home'); }}>
          <span className="brand-mark"><GraduationCap size={23} strokeWidth={2.2} /></span>
          <span className="brand-name">merit<span>map</span><small>FIND YOUR WAY FORWARD</small></span>
        </a>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => setPage(id)}>
              <Icon size={18} />
              <span>{label}</span>
              {id === 'saved' && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><Compass size={16} /></span>
            <strong>Your next step starts here.</strong>
            <p>Discover funding that fits your future.</p>
            <button onClick={() => setPage('matcher')}>Find my matches <ArrowRight size={14} /></button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>{NAV_ITEMS.find((item) => item.id === page)?.label}</strong></div>
          <div className="topbar-right">
            <span className="india-badge"><span>IN</span> Made for students in India</span>
            {user ? (
              <>
                <button className="text-button" onClick={handleLogout} title="Sign out">
                  <LogOut size={15} /> {user.name.split(' ')[0]}
                </button>
                <div className="avatar" title={user.email}>{user.name.slice(0, 1).toUpperCase()}</div>
              </>
            ) : (
              <button className="text-button" onClick={() => setPage('saved')}>Sign in</button>
            )}
          </div>
        </header>

        {page === 'home' && (
          <Dashboard
            stats={stats}
            statsLoading={statsLoading}
            statsError={statsError}
            scholarships={scholarships}
            scholarshipsLoading={scholarshipsLoading}
            scholarshipsError={scholarshipsError}
            category={category}
            setCategory={setCategory}
            closingSoon={closingSoon}
            setClosingSoon={setClosingSoon}
            search={search}
            setSearch={setSearch}
            onRetry={refreshScholarships}
            onMatch={() => setPage('matcher')}
          />
        )}
        {page === 'matcher' && (
          <Matcher
            user={user}
            onNeedAuth={() => setPage('saved')}
            onSaved={() => setPage('saved')}
          />
        )}
        {page === 'saved' && (
          <SavedMatches
            user={user}
            authReady={authReady}
            onAuth={handleAuth}
          />
        )}
        {page === 'admin' && <AdminPanel onMutation={handleMutation} />}
      </main>
    </div>
  );
}

function Dashboard({
  stats, statsLoading, statsError, scholarships, scholarshipsLoading, scholarshipsError,
  category, setCategory, closingSoon, setClosingSoon, search, setSearch, onRetry, onMatch,
}) {
  const categories = stats.byCategory || [];
  const query = search.trim().toLowerCase();
  const filteredScholarships = scholarships.filter((item) => (
    !query || [item.title, item.provider, item.category, item.description]
      .some((value) => String(value || '').toLowerCase().includes(query))
  ));
  return (
    <div className="page-wrap">
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR SCHOLARSHIP COMPASS</div>
          <h1>Make your next move<br /><span>count.</span></h1>
          <p className="welcome-copy">The right support can change everything. Explore scholarships built for your ambition.</p>
          <button className="button button-dark" onClick={onMatch}>Check my eligibility <ArrowRight size={16} /></button>
        </div>
        <div className="hero-illustration" aria-hidden="true">
          <div className="sun-disc" />
          <div className="hero-circle circle-one" />
          <div className="hero-circle circle-two" />
          <div className="hero-book"><span /><span /><span /></div>
          <div className="hero-cap"><div className="cap-top" /><div className="cap-base" /><div className="cap-tassel" /></div>
          <div className="hero-note"><CheckCircle2 size={15} /> Big dreams. Real support.</div>
        </div>
      </section>

      <section className="stats-grid" aria-label="Scholarship summary">
        <StatCard icon={Award} label="ACTIVE SCHOLARSHIPS" value={stats.totalActive} detail="Open opportunities" tone="lime" loading={statsLoading} />
        <StatCard icon={Clock3} label="CLOSING IN 14 DAYS" value={stats.closingSoon} detail="Don’t miss your window" tone="peach" loading={statsLoading} />
        <StatCard icon={LayoutDashboard} label="CATEGORIES" value={categories.length} detail="Ways to get support" tone="lavender" loading={statsLoading} />
        <div className="stat-card stat-category-card">
          <div className="stat-icon tone-sky"><SlidersHorizontal size={17} /></div>
          <div className="stat-label">MOST OPPORTUNITIES</div>
          <div className="stat-number category-number">{categories.length ? [...categories].sort((a, b) => b.count - a.count)[0].category : '—'}</div>
          <div className="stat-detail">Explore what fits you <ArrowDownRight size={13} /></div>
        </div>
      </section>
      {statsError && <InlineError message={`Could not load scholarship statistics: ${statsError}`} />}

      <section className="section-heading">
        <div><div className="eyebrow"><span className="eyebrow-line" /> CURATED FOR YOUR FUTURE</div><h2>Explore opportunities<span className="heading-period">.</span></h2></div>
        <div className="section-count">{scholarships.length} <span>scholarships</span></div>
      </section>

      <div className="filter-toolbar">
        <label className="search-box">
          <Search size={17} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search scholarships, providers..." aria-label="Search scholarships" />
          {search && <button className="clear-search" onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}
        </label>
        <label className="select-wrap">
          <span className="sr-only">Filter by category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item.category} value={item.category}>{item.category}</option>)}
          </select>
          <ChevronDown size={15} />
        </label>
        <button className={`toggle-filter ${closingSoon ? 'selected' : ''}`} onClick={() => setClosingSoon((value) => !value)}>
          <Clock3 size={15} /> Closing soon <span className="toggle-knob" />
        </button>
      </div>

      {scholarshipsLoading ? <LoadingState label="Finding opportunities for you..." /> : scholarshipsError ? (
        <ErrorState message={scholarshipsError} onRetry={onRetry} />
      ) : scholarships.length === 0 ? (
        <EmptyState title="No scholarships found" body="Try changing your filters or check back soon for new opportunities." />
      ) : filteredScholarships.length === 0 ? (
        <EmptyState title="No matches for that search" body="Try a different title, provider, or category." />
      ) : (
        <div className="scholarship-grid">
          {filteredScholarships.map((scholarship, index) => <ScholarshipCard key={scholarship._id} scholarship={scholarship} index={index} />)}
        </div>
      )}
      <footer className="page-footer"><span>MERITMAP · OPENING DOORS, ONE OPPORTUNITY AT A TIME</span><span>Made with care for India’s next generation <Heart size={12} fill="currentColor" /></span></footer>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, detail, tone, loading }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon tone-${tone}`}><Icon size={17} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-number">{loading ? <span className="skeleton skeleton-number" /> : value}</div>
      <div className="stat-detail">{detail}</div>
    </div>
  );
}

function ScholarshipCard({ scholarship, index }) {
  const days = daysUntil(scholarship.deadline);
  const color = ['lime', 'lavender', 'peach', 'sky'][index % 4];
  return (
    <article className={`scholarship-card card-${color}`}>
      <div className="card-topline"><span className={`category-pill pill-${color}`}>{scholarship.category}</span><button className="icon-button save-teaser" title="Find matches to save this opportunity"><Bookmark size={17} /></button></div>
      <div className="provider-row"><span className={`provider-mark mark-${color}`}><GraduationCap size={16} /></span><span>{scholarship.provider}</span></div>
      <h3>{scholarship.title}</h3>
      <p className="scholarship-description">{scholarship.description}</p>
      <div className="card-amount">{formatCurrency(scholarship.amount, scholarship.currency)}<span> / year</span></div>
      <div className="card-bottom">
        <div className="deadline-meta"><Clock3 size={14} /><span>Deadline <strong>{formatDate(scholarship.deadline)}</strong></span></div>
        {days !== null && days >= 0 && days <= 14 && <span className="closing-tag">Closing soon</span>}
      </div>
      <a className="card-link" href={scholarship.applicationUrl} target="_blank" rel="noreferrer">View scholarship <ArrowRight size={15} /></a>
    </article>
  );
}

function Matcher({ user, onNeedAuth, onSaved }) {
  const [form, setForm] = useState(Object.fromEntries(PROFILE_FIELDS.map((field) => [field.name, field.defaultValue || ''])));
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  function changeField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true); setError(''); setNotice('');
    const studentProfile = Object.fromEntries(
      Object.entries(form).filter(([key, value]) => key !== 'studentName' && value !== ''),
    );
    try {
      const matches = await apiRequest('/scholarships/match', {
        method: 'POST',
        body: JSON.stringify({ studentProfile }),
      });
      setResults({ matches, studentName: form.studentName.trim(), profile: studentProfile });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveResults() {
    if (!user) {
      setError('Sign in on the Saved matches tab to save your shortlist.');
      onNeedAuth();
      return;
    }
    if (!results?.studentName) {
      setNotice('Add your name above before saving this snapshot.');
      return;
    }
    setSaving(true); setError(''); setNotice('');
    try {
      await apiRequest('/matches', {
        method: 'POST',
        body: JSON.stringify({
          studentName: results.studentName,
          profile: results.profile,
          results: results.matches.map((match) => ({
            scholarship: match.scholarship._id,
            title: match.scholarship.title,
            eligible: match.eligible,
            score: match.score,
            passedRules: match.passedRules,
            failedRules: match.failedRules,
          })),
        }),
      });
      setNotice('Your match snapshot is saved.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-wrap inner-page">
      <div className="eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL SCHOLARSHIP FINDER</div>
      <div className="inner-heading-row"><div><h1 className="inner-title">Find your <span>fit.</span></h1><p className="inner-lede">A few details help us surface scholarships that match your story.</p></div><div className="matcher-badge"><Compass size={17} /> Free · takes 2 minutes</div></div>
      <div className="matcher-layout">
        <form className="profile-form panel" onSubmit={submit}>
          <div className="panel-heading"><div><span className="step-count">01</span><h2>About you</h2></div><span className="panel-hint">Fields marked <span className="required-mark">*</span> are required</span></div>
          <div className="form-grid">
            {PROFILE_FIELDS.map((field) => (
              <label className={`form-field ${field.name === 'studentName' ? 'field-wide' : ''}`} key={field.name}>
                <span>{field.label}{field.required && <em> *</em>}</span>
                {field.kind === 'select' ? (
                  <select value={form[field.name]} onChange={(event) => changeField(field.name, event.target.value)}>
                    <option value="">Select an option</option>
                    {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : (
                  <input type={field.kind} min={field.kind === 'number' ? '0' : undefined} step={field.kind === 'number' ? 'any' : undefined} required={field.required} value={form[field.name]} placeholder={field.placeholder} onChange={(event) => changeField(field.name, event.target.value)} />
                )}
              </label>
            ))}
          </div>
          <div className="form-note"><LockKeyhole size={14} /> Your profile is only used to check eligibility.</div>
          {error && <InlineError message={error} />}
          <button className="button button-dark submit-button" disabled={loading} type="submit">{loading ? <LoaderCircle className="spin" size={17} /> : <CheckCircle2 size={16} />}{loading ? 'Finding your matches...' : 'Find my scholarships'} {!loading && <ArrowRight size={16} />}</button>
        </form>
        <aside className="matcher-aside">
          <div className="match-aside-art"><div className="art-glow" /><div className="art-card art-card-back" /><div className="art-card art-card-front"><Award size={28} /><span>YOUR POTENTIAL</span><strong>Worth investing in.</strong></div><Award className="art-award" size={22} strokeWidth={1.8} /></div>
          <div className="aside-copy"><h3>More than a list.</h3><p>We check each scholarship’s criteria against your profile, so you can focus on the opportunities that matter.</p><div className="aside-perk"><CheckCircle2 size={16} /> Clear eligibility explanations</div><div className="aside-perk"><CheckCircle2 size={16} /> No missed criteria</div><div className="aside-perk"><CheckCircle2 size={16} /> Save results for later</div></div>
        </aside>
      </div>
      {notice && <div className="success-banner"><CheckCircle2 size={17} />{notice}{notice.includes('saved') && <button onClick={onSaved}>View saved matches <ArrowRight size={14} /></button>}</div>}
      {results && <MatchResults results={results.matches} onSave={saveResults} saving={saving} studentName={results.studentName} />}
    </div>
  );
}

function MatchResults({ results, onSave, saving, studentName }) {
  const eligible = results.filter((result) => result.eligible);
  const others = results.filter((result) => !result.eligible);
  return (
    <section className="results-section">
      <div className="results-heading">
        <div><div className="eyebrow"><span className="eyebrow-line" /> YOUR RESULTS</div><h2>{eligible.length ? `${eligible.length} promising ${eligible.length === 1 ? 'match' : 'matches'}` : 'Your matches are ready'}<span className="heading-period">.</span></h2><p>Ranked by eligibility and the criteria you meet.</p></div>
        <button className="button button-outline" onClick={onSave} disabled={saving}><Bookmark size={16} />{saving ? 'Saving...' : 'Save snapshot'}</button>
      </div>
      {!studentName && <p className="small-hint">You can see results now. Add your name to the form if you want to save this snapshot.</p>}
      {results.length === 0 ? <EmptyState title="No active scholarships yet" body="Check again later as new opportunities are added." /> : (
        <>
          {eligible.length > 0 && <><div className="result-group-title eligible-title"><CheckCircle2 size={17} /> Eligible for you <span>{eligible.length}</span></div><div className="result-list">{eligible.map((match) => <MatchCard key={match.scholarship._id} match={match} />)}</div></>}
          {others.length > 0 && <><div className="result-group-title other-title"><SlidersHorizontal size={16} /> More opportunities to explore <span>{others.length}</span></div><div className="result-list">{others.map((match) => <MatchCard key={match.scholarship._id} match={match} />)}</div></>}
        </>
      )}
    </section>
  );
}

function MatchCard({ match }) {
  const scholarship = match.scholarship;
  return (
    <article className={`match-card ${match.eligible ? 'match-eligible' : ''}`}>
      <div className="match-card-head"><div className={`match-status ${match.eligible ? 'status-eligible' : 'status-ineligible'}`}>{match.eligible ? <CheckCircle2 size={16} /> : <XCircle size={16} />}{match.eligible ? 'Eligible' : 'Not eligible yet'}</div><span className="score-pill">{match.score} rule{match.score === 1 ? '' : 's'} passed</span></div>
      <div className="match-card-title"><div><span className="category-mini">{scholarship.category}</span><h3>{scholarship.title}</h3><p>{scholarship.provider}</p></div><strong>{formatCurrency(scholarship.amount, scholarship.currency)}</strong></div>
      <div className="rule-explanations">
        {match.passedRules.map((rule, index) => <div className="rule-line rule-pass" key={`pass-${index}`}><Check size={14} /><span><strong>{rule.label || rule.field}</strong>{rule.actual !== undefined && <small>Your answer: {String(rule.actual)}</small>}</span></div>)}
        {match.failedRules.map((rule, index) => <div className="rule-line rule-fail" key={`fail-${index}`}><X size={14} /><span><strong>{rule.label || rule.field}</strong><small>{rule.actual === undefined ? 'Add this detail to see if you qualify.' : `Your answer: ${String(rule.actual)}`}</small></span></div>)}
        {match.passedRules.length + match.failedRules.length === 0 && <div className="rule-line rule-pass"><Check size={14} /><span><strong>No specific rules listed</strong><small>Review scholarship details before applying.</small></span></div>}
      </div>
      <div className="match-card-footer"><span><Clock3 size={14} /> Deadline: {formatDate(scholarship.deadline)}</span><a href={scholarship.applicationUrl} target="_blank" rel="noreferrer">Details <ArrowRight size={14} /></a></div>
    </article>
  );
}

function SavedMatches({ user, authReady, onAuth }) {
  return (
    <div className="page-wrap inner-page">
      <div className="eyebrow"><span className="eyebrow-line" /> KEEP YOUR SHORTLIST CLOSE</div>
      <div className="inner-heading-row">
        <div>
          <h1 className="inner-title">Saved <span>matches.</span></h1>
          <p className="inner-lede">Your snapshots, ready whenever you are.</p>
        </div>
      </div>
      {!authReady ? (
        <LoadingState label="Checking your session..." />
      ) : !user ? (
        <AuthCard onAuth={onAuth} />
      ) : (
        <SavedMatchesList key={user.id} />
      )}
    </div>
  );
}

function SavedMatchesList() {
  const { data, loading, error, refresh } = useRemoteData('/matches', []);
  const matches = Array.isArray(data) ? data : [];

  if (loading) return <LoadingState label="Loading your saved matches..." />;
  if (error) return <ErrorState message={error} onRetry={refresh} />;
  if (matches.length === 0) {
    return <EmptyState title="Nothing saved just yet" body="Run the eligibility matcher and save your results to build a shortlist." />;
  }

  return (
    <div className="saved-grid">
      {matches.map((item) => (
        <article className="saved-card panel" key={item._id}>
          <div className="saved-card-top">
            <div className="saved-avatar">{(item.studentName || '?').slice(0, 1).toUpperCase()}</div>
            <span className="saved-date">{formatDate(item.createdAt)}</span>
          </div>
          <h3>{item.studentName}’s shortlist</h3>
          <p>{Object.keys(item.profile || {}).length} profile details · {item.results?.length || 0} scholarships checked</p>
          <div className="saved-card-counts">
            <span className="count-eligible"><CheckCircle2 size={15} />{(item.results || []).filter((match) => match.eligible).length} eligible</span>
            <span>{(item.results || []).length} total</span>
          </div>
          <div className="saved-result-preview">
            {(item.results || []).slice(0, 3).map((result) => (
              <div key={result.scholarship?._id || result.title}>
                <span className={result.eligible ? 'preview-dot green' : 'preview-dot gray'} />
                {result.title}
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function AuthCard({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = mode === 'register'
        ? await registerUser({ name: name.trim(), email: email.trim(), password })
        : await loginUser({ email: email.trim(), password });
      onAuth(data.token, data.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="unlock-card panel" onSubmit={submit}>
      <div className="unlock-icon"><LockKeyhole size={22} /></div>
      <h2>{mode === 'login' ? 'Sign in to MeritMap' : 'Create a student account'}</h2>
      <p>Your saved match snapshots are private to your account.</p>

      {mode === 'register' && (
        <label className="form-field">
          <span>Full name</span>
          <input type="text" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ananya Sharma" />
        </label>
      )}
      <label className="form-field">
        <span>Email</span>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      </label>
      <label className="form-field">
        <span>Password</span>
        <input type="password" required minLength={mode === 'register' ? 6 : 1} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'} />
      </label>

      {error && <InlineError message={error} />}

      <button className="button button-dark" type="submit" disabled={busy}>
        {busy ? <LoaderCircle className="spin" size={16} /> : <ArrowRight size={15} />}
        {mode === 'login' ? 'Sign in' : 'Create account'}
      </button>

      <button
        type="button"
        className="text-button"
        style={{ marginTop: '0.75rem' }}
        onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
      >
        {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}
      </button>
    </form>
  );
}

function AdminPanel({ onMutation }) {
  const [adminKey, setAdminKey] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyScholarshipForm());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const { data, loading, error: listError, refresh } = useRemoteData('/scholarships', []);
  const scholarships = Array.isArray(data) ? data : [];

  function startEdit(item) {
    setEditing(item._id);
    setForm({
      title: item.title || '', provider: item.provider || '', description: item.description || '',
      amount: String(item.amount ?? ''), category: item.category || '',
      deadline: item.deadline ? new Date(item.deadline).toISOString().slice(0, 10) : '',
      applicationUrl: item.applicationUrl || '',
      rules: JSON.stringify(item.rules || [], null, 2),
    });
    setNotice('');
  }

  async function submitScholarship(event) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    let rules;
    try {
      rules = JSON.parse(form.rules || '[]');
      if (!Array.isArray(rules)) throw new Error('Rules must be a JSON array.');
    } catch (parseError) {
      setError(`Rules JSON is invalid: ${parseError.message}`);
      setBusy(false);
      return;
    }
    const body = {
      ...Object.fromEntries(Object.entries(form).filter(([key]) => key !== 'rules')),
      amount: Number(form.amount),
      currency: 'INR',
      deadline: form.deadline ? new Date(`${form.deadline}T23:59:59`).toISOString() : '',
      rules,
      isActive: true,
    };
    try {
      await apiRequest(`/scholarships${editing ? `/${editing}` : ''}`, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'x-admin-key': adminKey },
        body: JSON.stringify(body),
      });
      setNotice(editing ? 'Scholarship updated.' : 'Scholarship added.');
      setEditing(null); setForm(emptyScholarshipForm());
      await refresh();
      await onMutation(async () => {});
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteScholarship(id) {
    if (!window.confirm('Delete this scholarship? This cannot be undone.')) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await apiRequest(`/scholarships/${id}`, { method: 'DELETE', headers: { 'x-admin-key': adminKey } });
      setNotice('Scholarship deleted.');
      await refresh();
      await onMutation(async () => {});
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function emptyScholarshipForm() {
    return { title: '', provider: '', description: '', amount: '', category: '', deadline: '', applicationUrl: '', rules: '[]' };
  }

  return (
    <div className="page-wrap inner-page">
      <div className="eyebrow"><span className="eyebrow-line" /> SCHOLARSHIP MANAGEMENT</div>
      <div className="inner-heading-row"><div><h1 className="inner-title">Admin <span>desk.</span></h1><p className="inner-lede">Keep opportunities current for students across India.</p></div><span className="secure-badge"><LockKeyhole size={14} /> Protected</span></div>
      {!unlocked ? (
        <form className="unlock-card panel" onSubmit={(event) => { event.preventDefault(); setUnlocked(true); setError(''); }}>
          <div className="unlock-icon"><ShieldCheck size={22} /></div>
          <h2>Admin access</h2><p>Your key stays in this browser session and is never stored.</p>
          <label className="form-field"><span>Admin key</span><input type="password" autoComplete="off" required value={adminKey} onChange={(event) => setAdminKey(event.target.value)} placeholder="Enter x-admin-key" /></label>
          {error && <InlineError message={error} />}
          <button className="button button-dark" type="submit">Continue <ArrowRight size={15} /></button>
        </form>
      ) : (
        <div className="admin-layout">
          <form className="panel admin-form" onSubmit={submitScholarship}>
            <div className="panel-heading"><div><span className="step-count"><Plus size={14} /></span><h2>{editing ? 'Edit scholarship' : 'Add scholarship'}</h2></div><button type="button" className="text-button" onClick={() => { setUnlocked(false); setAdminKey(''); setEditing(null); }}>Lock panel <LockKeyhole size={13} /></button></div>
            <div className="admin-form-grid">
              {SCHOLARSHIP_FIELDS.map((field) => (
                <label key={field.name} className={`form-field ${field.type === 'textarea' ? 'field-wide' : ''}`}><span>{field.label}</span>
                  {field.type === 'textarea' ? <textarea required value={form[field.name]} rows="3" onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))} /> : <input required type={field.type} min={field.name === 'amount' ? '1' : undefined} value={form[field.name]} onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))} />}
                </label>
              ))}
              <label className="form-field field-wide"><span>Eligibility rules <small>(JSON array)</small></span><textarea rows="7" spellCheck="false" className="code-input" value={form.rules} onChange={(event) => setForm((current) => ({ ...current, rules: event.target.value }))} placeholder={'[{"field":"annualFamilyIncome","operator":"lte","value":350000,"label":"Income limit"}]'} /></label>
            </div>
            {error && <InlineError message={error} />}{notice && <div className="success-banner"><CheckCircle2 size={16} />{notice}</div>}
            <div className="admin-actions"><button type="submit" className="button button-dark" disabled={busy}>{busy ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}{editing ? 'Save changes' : 'Add scholarship'}</button>{editing && <button className="button button-quiet" type="button" onClick={() => { setEditing(null); setForm(emptyScholarshipForm()); }}>Cancel</button>}</div>
          </form>
          <section className="panel admin-list">
            <div className="panel-heading"><div><span className="step-count"><LayoutDashboard size={14} /></span><h2>Scholarships</h2></div><span className="panel-hint">{scholarships.length} active</span></div>
            {loading ? <LoadingState label="Loading scholarships..." /> : listError ? <ErrorState message={listError} onRetry={refresh} /> : scholarships.length === 0 ? <EmptyState title="No scholarships yet" body="Add the first opportunity using the form." /> : (
              <div className="admin-items">{scholarships.map((item) => <div className="admin-item" key={item._id}><div><strong>{item.title}</strong><span>{item.category} · {formatCurrency(item.amount)}</span></div><div className="admin-item-actions"><button className="icon-button" title="Edit scholarship" onClick={() => startEdit(item)}><SlidersHorizontal size={15} /></button><button className="icon-button danger-icon" title="Delete scholarship" disabled={busy} onClick={() => deleteScholarship(item._id)}><Trash2 size={15} /></button></div></div>)}</div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function InlineError({ message }) {
  return <div className="inline-error" role="alert"><XCircle size={16} /><span>{message}</span></div>;
}

function LoadingState({ label }) {
  return <div className="loading-state"><LoaderCircle className="spin" size={21} /><span>{label}</span></div>;
}

function ErrorState({ message, onRetry }) {
  return <div className="empty-state error-state"><div className="empty-icon error-empty"><XCircle size={21} /></div><h3>We hit a small snag.</h3><p>{message}</p>{onRetry && <button className="button button-outline" onClick={onRetry}>Try again <ArrowRight size={14} /></button>}</div>;
}

function EmptyState({ title, body }) {
  return <div className="empty-state"><div className="empty-icon"><Search size={20} /></div><h3>{title}</h3><p>{body}</p></div>;
}

export default App;