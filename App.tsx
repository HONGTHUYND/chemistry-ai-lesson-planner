import { NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { api, uploadDocx, API_BASE } from './api';
import { useEffect, useState } from 'react';

type Lesson = any;
type Suggestion = any;

function Layout({ children }: { children: React.ReactNode }) {
  const menu = [
    ['/', 'Trang chủ'],
    ['/new-lesson', 'Soạn mới KHBD'],
    ['/upgrade-lesson', 'Nâng cấp giáo án'],
    ['/review-codes', 'Duyệt mã AI/NLS'],
    ['/my-lessons', 'Giáo án của tôi'],
    ['/competency-codes', 'Kho mã năng lực'],
    ['/settings', 'Cài đặt']
  ];
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand">CHEMISTRY AI<br/><span>LESSON PLANNER</span></div>
      {menu.map(([to, label]) => <NavLink key={to} to={to} className={({isActive}) => isActive ? 'active nav' : 'nav'}>{label}</NavLink>)}
      <div className="small muted footer">By Hồng Thủy Đặng<br/>THPT Nguyễn Du</div>
    </aside>
    <main className="main">{children}</main>
  </div>;
}

function Dashboard() {
  const [lessons,setLessons]=useState<Lesson[]>([]);
  useEffect(()=>{api('/lessons').then(setLessons).catch(()=>{})},[]);
  return <div>
    <h1>Chemistry AI Lesson Planner</h1>
    <p className="lead">Soạn và nâng cấp kế hoạch bài dạy Hóa học 10 KNTT, gắn mã AI theo QĐ 3439 và mã Năng lực số.</p>
    <div className="cards">
      <NavLink className="bigcard" to="/new-lesson">➕ SOẠN MỚI KẾ HOẠCH BÀI DẠY</NavLink>
      <NavLink className="bigcard" to="/upgrade-lesson">📄 NÂNG CẤP GIÁO ÁN CÓ SẴN</NavLink>
    </div>
    <h2>Giáo án gần đây</h2>
    <LessonTable lessons={lessons.slice(0,5)} />
  </div>;
}

function LessonTable({lessons}:{lessons:Lesson[]}) {
  return <table><thead><tr><th>Tên bài</th><th>Lớp</th><th>Trạng thái</th><th>Điểm</th><th>Thao tác</th></tr></thead><tbody>
    {lessons.map(l=><tr key={l.id}><td>{l.title}</td><td>{l.grade}</td><td>{l.status}</td><td>{l.qualityScore || ''}</td><td><NavLink to={`/lesson-result/${l.id}`}>Xem</NavLink> · <NavLink to={`/review-codes?lessonId=${l.id}`}>Duyệt mã</NavLink></td></tr>)}
  </tbody></table>;
}

function NewLesson() {
  const nav=useNavigate();
  const [form,setForm]=useState({title:'Bài 2 - Nguyên tố hóa học', grade:'10', chapter:'Chương 1. Cấu tạo nguyên tử', duration:'2 tiết', sourceContent:''});
  const [loading,setLoading]=useState(false);
  async function create(){setLoading(true); try{const lesson=await api('/lessons',{method:'POST',body:JSON.stringify({...form, mode:'new'})}); nav(`/lesson-result/${lesson.id}`)} finally{setLoading(false)}}
  return <div><h1>Soạn mới kế hoạch bài dạy</h1>
    <div className="formgrid"><label>Tên bài<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Lớp<input value={form.grade} onChange={e=>setForm({...form,grade:e.target.value})}/></label><label>Chủ đề/chương<input value={form.chapter} onChange={e=>setForm({...form,chapter:e.target.value})}/></label><label>Thời lượng<input value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}/></label></div>
    <label>Dữ liệu nguồn hoặc yêu cầu<textarea rows={8} value={form.sourceContent} onChange={e=>setForm({...form,sourceContent:e.target.value})} placeholder="Dán nội dung bài học hoặc để trống để tạo bản nháp."/></label>
    <button onClick={create} disabled={loading}>{loading?'Đang tạo...':'Tạo bài học'}</button>
  </div>;
}

function UpgradeLesson() {
  const nav=useNavigate();
  const [file,setFile]=useState<File|null>(null); const [preview,setPreview]=useState(''); const [loading,setLoading]=useState(false);
  async function upload(){if(!file)return;setLoading(true);try{const r=await uploadDocx(file);setPreview(r.extractedText);nav(`/lesson-result/${r.lessonId}`)}finally{setLoading(false)}}
  return <div><h1>Nâng cấp giáo án có sẵn</h1><p>Upload file Word `.docx`. App sẽ đọc nội dung, phân tích hoạt động, gợi ý mã AI/NLS.</p>
    <input type="file" accept=".docx" onChange={e=>setFile(e.target.files?.[0]||null)}/><button onClick={upload} disabled={!file||loading}>{loading?'Đang đọc file...':'Upload và đọc Word'}</button>
    {preview && <pre className="preview">{preview.slice(0,3000)}</pre>}
  </div>;
}

function ReviewCodes() {
  const [lessons,setLessons]=useState<Lesson[]>([]); const [lessonId,setLessonId]=useState(new URLSearchParams(location.hash.split('?')[1]||'').get('lessonId')||'');
  const [suggestions,setSuggestions]=useState<Suggestion[]>([]); const [message,setMessage]=useState('');
  useEffect(()=>{api('/lessons').then((ls:any[])=>{setLessons(ls); if(!lessonId&&ls[0])setLessonId(ls[0].id)})},[]);
  useEffect(()=>{if(lessonId) load()},[lessonId]);
  async function load(){setSuggestions(await api(`/lessons/${lessonId}/code-suggestions`));}
  async function analyze(){setMessage('Đang phân tích...'); await api('/ai/analyze-resources',{method:'POST',body:JSON.stringify({lessonId})}); setMessage('Đang gợi ý mã AI...'); await api('/ai/assign-ai-codes',{method:'POST',body:JSON.stringify({lessonId})}); setMessage('Đang gợi ý mã NLS...'); await api('/ai/assign-digital-codes',{method:'POST',body:JSON.stringify({lessonId})}); setMessage('Đã gợi ý xong.'); await load();}
  async function act(id:string, action:string){await api(`/code-suggestions/${id}/${action}`,{method:'PUT',body:JSON.stringify({})}); await load();}
  return <div><h1>Duyệt mã AI/NLS</h1><select value={lessonId} onChange={e=>setLessonId(e.target.value)}>{lessons.map(l=><option value={l.id} key={l.id}>{l.title}</option>)}</select> <button onClick={analyze} disabled={!lessonId}>Phân tích & gợi ý mã</button><p>{message}</p>
    <table><thead><tr><th>Hoạt động</th><th>Mã</th><th>Loại</th><th>Lý do</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{suggestions.map(s=><tr key={s.id}><td>{s.activity?.name||''}<br/><span className="small">{s.activity?.description}</span></td><td className={s.code?.type==='ai'?'aiCode':'digitalCode'}>[{s.code?.code}]</td><td>{s.code?.type}</td><td>{s.reason}</td><td>{s.status}</td><td><button onClick={()=>act(s.id,'approve')}>Chấp nhận</button><button onClick={()=>act(s.id,'reject')}>Bỏ</button></td></tr>)}</tbody></table>
  </div>;
}

function LessonResult() {
  const {id}=useParams(); const [lesson,setLesson]=useState<Lesson|null>(null); const [msg,setMsg]=useState('');
  async function load(){setLesson(await api(`/lessons/${id}`));}
  useEffect(()=>{load()},[id]);
  async function generate(){setMsg('Đang tạo giáo án...'); try{await api('/ai/generate-lesson',{method:'POST',body:JSON.stringify({lessonId:id})}); setMsg('Đã tạo giáo án.'); await load();}catch(e:any){setMsg(e.message)}}
  async function qc(){const r=await api('/ai/quality-check',{method:'POST',body:JSON.stringify({lessonId:id})}); setMsg(`Điểm kiểm định: ${r.qualityScore} - ${r.overallStatus}`); await load();}
  async function exp(){try{const r=await api('/export/docx',{method:'POST',body:JSON.stringify({lessonId:id})}); setMsg('Đã xuất Word. Đang tải...'); window.open(`${API_BASE.replace('/api','')}${r.downloadUrl}`,'_blank')}catch(e:any){setMsg(e.message)}}
  if(!lesson)return <p>Đang tải...</p>;
  return <div><h1>{lesson.title}</h1><p>Lớp {lesson.grade} · {lesson.bookSeries} · Trạng thái: {lesson.status}</p><div className="toolbar"><button onClick={async()=>{await api('/ai/analyze-resources',{method:'POST',body:JSON.stringify({lessonId:id})}); await load();}}>Phân tích hoạt động</button><button onClick={generate}>Tạo giáo án</button><button onClick={qc}>Kiểm định</button><button onClick={exp}>Xuất Word</button><NavLink to={`/review-codes?lessonId=${id}`}>Duyệt mã</NavLink></div><p className="notice">{msg}</p>
    <h2>Mã đã gắn</h2><ul>{lesson.suggestions?.map((s:any)=><li key={s.id}><span className={s.code.type==='ai'?'aiCode':'digitalCode'}>[{s.code.code}]</span> {s.status} - {s.reason}</li>)}</ul>
    <h2>Nội dung giáo án</h2><pre className="lessonContent">{lesson.generatedContent || lesson.sourceContent || 'Chưa có nội dung.'}</pre>
  </div>;
}

function MyLessons(){const[lessons,setLessons]=useState<Lesson[]>([]);useEffect(()=>{api('/lessons').then(setLessons)},[]);return <div><h1>Giáo án của tôi</h1><LessonTable lessons={lessons}/></div>}

function CompetencyCodes(){const[ai,setAi]=useState<any[]>([]);const[d,setD]=useState<any[]>([]);useEffect(()=>{api('/codes/ai').then(setAi);api('/codes/digital').then(setD)},[]);return <div><h1>Kho mã năng lực</h1><h2>Mã AI theo QĐ 3439</h2><table><tbody>{ai.map(c=><tr><td className="aiCode">[{c.code}]</td><td>{c.domain}</td><td>{c.name}</td><td>{c.description}</td></tr>)}</tbody></table><h2>Mã Năng lực số</h2><table><tbody>{d.map(c=><tr><td className="digitalCode">[{c.code}]</td><td>{c.name}</td><td>{c.description}</td></tr>)}</tbody></table></div>}

function Settings(){const[form,setForm]=useState<any>({teacherName:'',schoolName:'',modelName:'gemini-1.5-flash',apiKey:''});const[msg,setMsg]=useState('');useEffect(()=>{api('/settings').then((r:any)=>setForm({...form,teacherName:r.setting?.teacherName||r.user?.name,schoolName:r.setting?.schoolName||r.user?.school,modelName:r.setting?.modelName||'gemini-1.5-flash',apiKey:''}))},[]);async function save(){await api('/settings',{method:'PUT',body:JSON.stringify(form)});setMsg('Đã lưu cài đặt.')}async function test(){try{const r=await api('/settings/test-ai-key',{method:'POST',body:JSON.stringify(form)});setMsg(r.text||'Kết nối thành công.')}catch(e:any){setMsg(e.message)}}return <div><h1>Cài đặt</h1><div className="formgrid"><label>Tên giáo viên<input value={form.teacherName||''} onChange={e=>setForm({...form,teacherName:e.target.value})}/></label><label>Trường<input value={form.schoolName||''} onChange={e=>setForm({...form,schoolName:e.target.value})}/></label><label>Model<input value={form.modelName||''} onChange={e=>setForm({...form,modelName:e.target.value})}/></label><label>Gemini API key<input type="password" value={form.apiKey||''} onChange={e=>setForm({...form,apiKey:e.target.value})}/></label></div><button onClick={test}>Kiểm tra kết nối</button><button onClick={save}>Lưu</button><p>{msg}</p></div>}

export default function App(){return <Layout><Routes><Route path="/" element={<Dashboard/>}/><Route path="/new-lesson" element={<NewLesson/>}/><Route path="/upgrade-lesson" element={<UpgradeLesson/>}/><Route path="/review-codes" element={<ReviewCodes/>}/><Route path="/lesson-result/:id" element={<LessonResult/>}/><Route path="/my-lessons" element={<MyLessons/>}/><Route path="/competency-codes" element={<CompetencyCodes/>}/><Route path="/settings" element={<Settings/>}/></Routes></Layout>}
