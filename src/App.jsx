import { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { createClient } from '@supabase/supabase-js';
import { translations, languages } from './translations';
import { analyzeClaim } from './utils/structuralMicroscope';
const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
const API_KEY = import.meta.env.VITE_OPENROUTER_KEY;
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

const AUTH_STR = {
  en:{register:'Register',login:'Login',email:'Email',password:'Password',createAccount:'Create account',signIn:'Sign in',noAccount:'No account?',hasAccount:'Already have an account?',invalidEmail:'Invalid email',passwordShort:'Min 6 characters',wrongPassword:'Wrong password',profile:'Profile',appearance:'Appearance',data:'Data',about:'About',changeEmail:'Change email',changePassword:'Change password',newPassword:'New password',save:'Save',cancel:'Cancel',clearHistory:'Clear history',resetAll:'Reset all data',logout:'Log out',account:'Account',back:'Back',checkEmail:'Check your email to confirm',passwordReset:'Password reset link sent',updatePassword:'Update password',success:'Success',error:'Error',theme:'Theme',language:'Language'},
  ru:{register:'Регистрация',login:'Вход',email:'Email',password:'Пароль',createAccount:'Создать аккаунт',signIn:'Войти',noAccount:'Нет аккаунта?',hasAccount:'Уже есть аккаунт?',invalidEmail:'Неверный email',passwordShort:'Минимум 6 символов',wrongPassword:'Неверный пароль',profile:'Профиль',appearance:'Оформление',data:'Данные',about:'О приложении',changeEmail:'Сменить email',changePassword:'Сменить пароль',newPassword:'Новый пароль',save:'Сохранить',cancel:'Отмена',clearHistory:'Очистить историю',resetAll:'Сбросить все данные',logout:'Выйти',account:'Аккаунт',back:'Назад',checkEmail:'Проверьте почту для подтверждения',passwordReset:'Ссылка для сброса отправлена',updatePassword:'Обновить пароль',success:'Успешно',error:'Ошибка',theme:'Тема',language:'Язык'},
  es:{register:'Registrarse',login:'Iniciar sesión',email:'Correo',password:'Contraseña',createAccount:'Crear cuenta',signIn:'Entrar',noAccount:'¿Sin cuenta?',hasAccount:'¿Ya tienes cuenta?',invalidEmail:'Email inválido',passwordShort:'Mínimo 6 caracteres',wrongPassword:'Contraseña incorrecta',profile:'Perfil',appearance:'Apariencia',data:'Datos',about:'Acerca de',changeEmail:'Cambiar email',changePassword:'Cambiar contraseña',newPassword:'Nueva contraseña',save:'Guardar',cancel:'Cancelar',clearHistory:'Borrar historial',resetAll:'Restablecer todo',logout:'Salir',account:'Cuenta',back:'Volver',checkEmail:'Revisa tu correo para confirmar',passwordReset:'Enlace de restablecimiento enviado',updatePassword:'Actualizar contraseña',success:'Éxito',error:'Error',theme:'Tema',language:'Idioma'},
  fr:{register:"S'inscrire",login:'Connexion',email:'Email',password:'Mot de passe',createAccount:'Créer un compte',signIn:'Se connecter',noAccount:'Pas de compte?',hasAccount:'Déjà un compte?',invalidEmail:'Email invalide',passwordShort:'Min 6 caractères',wrongPassword:'Mot de passe incorrect',profile:'Profil',appearance:'Apparence',data:'Données',about:'À propos',changeEmail:'Changer email',changePassword:'Changer mot de passe',newPassword:'Nouveau mot de passe',save:'Sauvegarder',cancel:'Annuler',clearHistory:'Effacer historique',resetAll:'Réinitialiser',logout:'Déconnexion',account:'Compte',back:'Retour',checkEmail:'Vérifiez votre email',passwordReset:'Lien envoyé',updatePassword:'Mettre à jour',success:'Succès',error:'Erreur',theme:'Thème',language:'Langue'},
  de:{register:'Registrieren',login:'Anmelden',email:'E-Mail',password:'Passwort',createAccount:'Konto erstellen',signIn:'Einloggen',noAccount:'Kein Konto?',hasAccount:'Schon ein Konto?',invalidEmail:'Ungültige E-Mail',passwordShort:'Min 6 Zeichen',wrongPassword:'Falsches Passwort',profile:'Profil',appearance:'Aussehen',data:'Daten',about:'Über',changeEmail:'E-Mail ändern',changePassword:'Passwort ändern',newPassword:'Neues Passwort',save:'Speichern',cancel:'Abbrechen',clearHistory:'Verlauf löschen',resetAll:'Alles zurücksetzen',logout:'Abmelden',account:'Konto',back:'Zurück',checkEmail:'E-Mail prüfen',passwordReset:'Link gesendet',updatePassword:'Aktualisieren',success:'Erfolg',error:'Fehler',theme:'Thema',language:'Sprache'}
};
const getAuthStr = (lang) => AUTH_STR[lang] || AUTH_STR.en;

const getPrompt = (ln) => `Evaluate claim against 5 principles: Identity, Non-Contradiction, Causality, Finality, Hierarchy. For each: status PASS/FAIL/PARTIAL, status_label in ${ln}, justification in ${ln}. overall_verdict in ${ln}, verdict_color green/red, conclusion in ${ln}. JSON only: {"identity":{"status":"","status_label":"","justification":""},"non_contradiction":{"status":"","status_label":"","justification":""},"causality":{"status":"","status_label":"","justification":""},"finality":{"status":"","status_label":"","justification":""},"hierarchy":{"status":"","status_label":"","justification":""},"overall_verdict":"","verdict_color":"","conclusion":""}`;
const PK = ['identity','non_contradiction','causality','finality','hierarchy'];
const validate = (d) => { for (const k of [...PK,'overall_verdict','verdict_color','conclusion']) if (!(k in d)) return `Missing ${k}`; for (const k of PK) { if (!d[k].status || !['PASS','FAIL','PARTIAL'].includes(d[k].status)) return `Bad ${k}`; if (!d[k].justification) return `No just ${k}`; } if (!['green','red'].includes(d.verdict_color)) return 'Bad color'; return null; };

const Logo = ({size=40}) => <svg width={size} height={size} viewBox="0 0 100 100" fill="none"><circle cx="20" cy="50" r="8" stroke="var(--accent)" strokeWidth="1.5"/><circle cx="80" cy="50" r="8" stroke="var(--accent)" strokeWidth="1.5"/><line x1="28" y1="50" x2="72" y2="50" stroke="var(--accent)" strokeWidth="1"/><circle cx="20" cy="50" r="2" fill="var(--accent)"/><circle cx="80" cy="50" r="2" fill="var(--accent)"/></svg>;
const Modal = ({children,off,wide}) => <div className="modal-overlay animate-fade" onClick={off}><div className="modal-box animate-fade-up" style={{maxWidth:wide?'720px':'520px'}} onClick={e=>e.stopPropagation()}>{children}</div></div>;
const InputField = ({label,type,value,onChange,onKeyDown,placeholder}) => <div className="mb-4"><label className="block text-xs tracking-[0.15em] mb-2" style={{color:'var(--text-muted)',fontFamily:'var(--font-ui)'}}>{label.toUpperCase()}</label><input type={type} value={value} onChange={onChange} onKeyDown={onKeyDown} placeholder={placeholder} className="w-full p-3 text-base" style={{background:'transparent',border:'1px solid var(--glass-border)',color:'var(--text)',borderRadius:'var(--radius)',fontFamily:'var(--font-ui)',outline:'none'}}/></div>;

const LangModal = ({cur,on,off,t}) => <Modal off={off}><h3 className="font-display text-2xl mb-6 text-center" style={{color:'var(--text)'}}>{t.selectLanguage}</h3><div className="grid grid-cols-2 gap-2" style={{maxHeight:'60vh',overflowY:'auto'}}>{languages.map(l=><button key={l.code} onClick={()=>on(l.code)} className={`py-3 px-2 text-sm ${cur===l.code?'btn-luxury':'btn-outline'}`}>{l.name}</button>)}</div></Modal>;
const ThemeModal = ({cur,on,off,t}) => { const themes = [{key:'athenian',name:t.themeNames.athenian},{key:'bauhaus',name:t.themeNames.bauhaus},{key:'swiss',name:t.themeNames.swiss},{key:'wabisabi',name:t.themeNames.wabisabi},{key:'deco',name:t.themeNames.deco}]; return <Modal off={off}><h3 className="font-display text-2xl mb-6 text-center" style={{color:'var(--text)'}}>{t.selectDesign}</h3><div className="space-y-2">{themes.map(th=><button key={th.key} onClick={()=>on(th.key)} className="w-full p-4 flex items-center justify-between" style={{background:'var(--bg-solid)',border:`2px solid ${cur===th.key?'var(--accent)':'var(--glass-border)'}`,borderRadius:'var(--radius)'}}><div className="text-left"><div className="font-display text-base" style={{color:'var(--text)'}}>{th.name}</div></div><div className="w-10 h-10" style={{background:'var(--btn-grad)',borderRadius:'var(--radius)'}}/></button>)}</div></Modal>; };

const PhilosophyModal = ({off,t}) => <Modal off={off} wide>
  <div style={{textAlign:'center',marginBottom:'24px'}}><Logo size={64}/></div>
  <h2 className="font-display text-2xl sm:text-3xl mb-6 text-center" style={{color:'var(--text)',letterSpacing:'0.05em',lineHeight:1.2}}>{t.philosophy.title}</h2>
  <div className="glass" style={{padding:'24px',marginBottom:'16px',borderRadius:'var(--radius)'}}>
    <div style={{fontSize:'10px',letterSpacing:'0.25em',color:'var(--accent)',marginBottom:'12px',fontFamily:'var(--font-ui)',fontWeight:'600'}}>DEFINITION</div>
    <p className="font-body" style={{fontSize:'16px',color:'var(--text)',lineHeight:1.7}}>{t.philosophy.definition}</p>
  </div>
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
    <div className="glass" style={{padding:'20px',borderRadius:'var(--radius)'}}>
      <div style={{fontSize:'10px',letterSpacing:'0.25em',color:'var(--accent)',marginBottom:'10px',fontFamily:'var(--font-ui)',fontWeight:'600'}}>STRUCTURE</div>
      <p className="font-body" style={{fontSize:'14px',color:'var(--text)',lineHeight:1.6}}>{t.philosophy.structure}</p>
    </div>
    <div className="glass" style={{padding:'20px',borderRadius:'var(--radius)'}}>
      <div style={{fontSize:'10px',letterSpacing:'0.25em',color:'var(--accent)',marginBottom:'10px',fontFamily:'var(--font-ui)',fontWeight:'600'}}>DYNAMICS</div>
      <p className="font-body" style={{fontSize:'14px',color:'var(--text)',lineHeight:1.6}}>{t.philosophy.dynamics}</p>
    </div>
    <div className="glass" style={{padding:'20px',borderRadius:'var(--radius)'}}>
      <div style={{fontSize:'10px',letterSpacing:'0.25em',color:'var(--accent)',marginBottom:'10px',fontFamily:'var(--font-ui)',fontWeight:'600'}}>RELEVANCE</div>
      <p className="font-body" style={{fontSize:'14px',color:'var(--text)',lineHeight:1.6}}>{t.philosophy.relevance}</p>
    </div>
  </div>
  <button onClick={off} className="w-full btn-luxury py-3 text-xs tracking-[0.2em] mt-8">{t.gotIt}</button>
</Modal>;

const SettingsModal = ({user,onClose,onLogout,onClearHistory,onResetAll,onThemeChange,onLangChange,themeKey,lang,a,t}) => {
  const [tab,setTab] = useState('profile');
  const [newEmail,setNewEmail] = useState(user.email);
  const [newPwd,setNewPwd] = useState('');
  const [msg,setMsg] = useState('');
  const [msgType,setMsgType] = useState('success');
  const saveEmail = async () => {
    if(!newEmail.includes('@')){setMsg(a.invalidEmail);setMsgType('error');return;}
    const {error} = await supabase.auth.updateUser({email:newEmail});
    if(error){setMsg(error.message);setMsgType('error');}else{setMsg('Email update requested');setMsgType('success');}
  };
  const savePwd = async () => {
    if(!newPwd||newPwd.length<6){setMsg(a.passwordShort);setMsgType('error');return;}
    const {error} = await supabase.auth.updateUser({password:newPwd});
    if(error){setMsg(error.message);setMsgType('error');}else{setMsg(a.success);setMsgType('success');setNewPwd('');}
  };
  const resetPwd = async () => {
    if(!user.email){setMsg(a.invalidEmail);setMsgType('error');return;}
    const {error} = await supabase.auth.resetPasswordForEmail(user.email,{redirectTo:window.location.origin});
    if(error){setMsg(error.message);setMsgType('error');}else{setMsg(a.passwordReset);setMsgType('success');}
  };
  const tabs = [{k:'profile',l:a.profile},{k:'appearance',l:a.appearance},{k:'data',l:a.data},{k:'about',l:a.about}];
  return <Modal off={onClose} wide>
    <div className="flex gap-2 mb-6 border-b" style={{borderColor:'var(--glass-border)',overflowX:'auto'}}>
      {tabs.map(tb=><button key={tb.k} onClick={()=>{setTab(tb.k);setMsg('');}} className="px-4 py-2 text-xs tracking-wider whitespace-nowrap" style={{borderBottom:tab===tb.k?'2px solid var(--accent)':'2px solid transparent',color:tab===tb.k?'var(--accent)':'var(--text-muted)',fontFamily:'var(--font-ui)'}}>{tb.l.toUpperCase()}</button>)}
    </div>
    {tab==='profile'&&<div>
      <h3 className="font-display text-xl mb-4" style={{color:'var(--text)'}}>{a.profile}</h3>
      <div className="glass p-3 mb-4"><div className="text-xs tracking-[0.2em] mb-1" style={{color:'var(--text-muted)'}}>{a.changeEmail.toUpperCase()}</div><div className="font-body" style={{color:'var(--text)'}}>{user.email}</div></div>
      <InputField label={a.changeEmail} type="email" value={newEmail} onChange={e=>setNewEmail(e.target.value)}/>
      <button onClick={saveEmail} className="btn-luxury px-6 py-2 text-xs tracking-wider mb-6">{a.save}</button>
      <h3 className="font-display text-xl mb-4 mt-8" style={{color:'var(--text)'}}>{a.changePassword}</h3>
      <InputField label={a.newPassword} type="password" value={newPwd} onChange={e=>setNewPwd(e.target.value)}/>
      <button onClick={savePwd} className="btn-luxury px-6 py-2 text-xs tracking-wider mb-4">{a.updatePassword}</button>
      <button onClick={resetPwd} className="btn-outline px-6 py-2 text-xs tracking-wider mb-6">{a.passwordReset}</button>
      {msg&&<p className="text-sm mb-4" style={{color:msgType==='success'?'var(--accent)':'var(--danger)'}}>{msg}</p>}
      <button onClick={()=>{onLogout();onClose();}} className="w-full btn-outline py-3 text-xs tracking-wider mt-8" style={{borderColor:'var(--danger)',color:'var(--danger)'}}>{a.logout.toUpperCase()}</button>
    </div>}
    {tab==='appearance'&&<div>
      <h3 className="font-display text-xl mb-4" style={{color:'var(--text)'}}>{a.appearance}</h3>
      <h4 className="font-display text-base mb-3 mt-6" style={{color:'var(--text)'}}>{a.theme}</h4>
      <div className="grid grid-cols-2 gap-2 mb-6">{[{key:'athenian',name:t.themeNames.athenian},{key:'bauhaus',name:t.themeNames.bauhaus},{key:'swiss',name:t.themeNames.swiss},{key:'wabisabi',name:t.themeNames.wabisabi},{key:'deco',name:t.themeNames.deco}].map(th=><button key={th.key} onClick={()=>onThemeChange(th.key)} className={`p-3 text-sm ${themeKey===th.key?'btn-luxury':'btn-outline'}`}>{th.name}</button>)}</div>
      <h4 className="font-display text-base mb-3" style={{color:'var(--text)'}}>{a.language}</h4>
      <div className="grid grid-cols-2 gap-2">{languages.map(l=><button key={l.code} onClick={()=>onLangChange(l.code)} className={`py-2 text-sm ${lang===l.code?'btn-luxury':'btn-outline'}`}>{l.name}</button>)}</div>
    </div>}
    {tab==='data'&&<div>
      <h3 className="font-display text-xl mb-4" style={{color:'var(--text)'}}>{a.data}</h3>
      <button onClick={()=>{if(confirm('Clear history?'))onClearHistory();}} className="w-full btn-outline py-3 text-xs tracking-wider mb-3">{a.clearHistory.toUpperCase()}</button>
      <button onClick={()=>{if(confirm('Reset ALL data?'))onResetAll();}} className="w-full btn-outline py-3 text-xs tracking-wider" style={{borderColor:'var(--danger)',color:'var(--danger)'}}>{a.resetAll.toUpperCase()}</button>
    </div>}
    {tab==='about'&&<div>
      <h3 className="font-display text-xl mb-4" style={{color:'var(--text)'}}>{a.about}</h3>
      <div className="glass p-4 mb-4"><div className="text-xs tracking-[0.2em] mb-2" style={{color:'var(--text-muted)'}}>{t.versionLabel}</div><div className="font-display text-lg" style={{color:'var(--text)'}}>{t.version}</div></div>
      <div className="glass p-4 mb-4"><div className="text-xs tracking-[0.2em] mb-2" style={{color:'var(--text-muted)'}}>{t.signedInAs}</div><div className="font-body text-base" style={{color:'var(--text)'}}>{user.email}</div></div>
      <p className="font-body text-sm" style={{color:'var(--text-muted)'}}>{t.aboutText}</p>
    </div>}
  </Modal>;
};

const PrinModal = ({p,off,t}) => { const i = t.principleDescriptions[p]; return <Modal off={off}><h3 className="font-display text-2xl mb-4" style={{color:'var(--text)'}}>{i.title}</h3><p className="font-body text-lg leading-relaxed mb-6" style={{color:'var(--text-muted)'}}>{i.text}</p><button onClick={off} className="w-full btn-luxury py-3 text-xs tracking-[0.2em]">{t.gotIt}</button></Modal>; };
const CatModal = ({cat,off,t}) => { const title = t.categories[cat]; const desc = t.categoryDesc[cat]; return <Modal off={off}><h3 className="font-display text-2xl mb-4" style={{color:'var(--text)'}}>{title}</h3><p className="font-body text-lg leading-relaxed mb-6" style={{color:'var(--text-muted)'}}>{desc}</p><button onClick={off} className="w-full btn-luxury py-3 text-xs tracking-[0.2em]">{t.gotIt}</button></Modal>; };
const GiantModal = ({giant,off,t}) => { const name = t.giants[giant]; const axiom = t.giantAxioms[giant]; const res = t.giantResults[giant]; const isK = res.color==='green'; return <Modal off={off}><div style={{textAlign:'center',marginBottom:'16px'}}><Logo size={48}/></div><h3 className="font-display text-3xl mb-2" style={{color:'var(--text)'}}>{name}</h3><div className="glass" style={{padding:'20px',marginBottom:'16px',borderRadius:'var(--radius)'}}><div style={{fontSize:'10px',letterSpacing:'0.2em',color:'var(--text-muted)',marginBottom:'8px'}}>AXIOM</div><p className="font-body" style={{fontStyle:'italic',fontSize:'18px',color:'var(--text)',lineHeight:1.5}}>"{axiom}"</p></div><div style={{background:isK?'var(--success)':'var(--danger)',color:'#fff',padding:'20px',textAlign:'center',marginBottom:'16px',borderRadius:'var(--radius)'}}><div style={{fontSize:'10px',letterSpacing:'0.2em',opacity:0.85,marginBottom:'6px'}}>{t.verdict.toUpperCase()}</div><div className="font-display" style={{fontSize:'18px'}}>{res.verdict}</div></div><p className="font-body" style={{fontSize:'15px',color:'var(--text-muted)',lineHeight:1.6}}>{res.summary}</p><button onClick={off} className="w-full btn-luxury py-3 text-xs tracking-[0.2em] mt-6">{t.gotIt}</button></Modal>; };
const ResultCard = ({claim,result,ref,t}) => { const isK = result.verdict_color==='green'; const sc = s => s==='PASS'?{c:'var(--success)'}:s==='FAIL'?{c:'var(--danger)'}:{c:'var(--accent)'}; return <div ref={ref} className="glass" style={{padding:'40px',width:'100%',maxWidth:'640px',color:'var(--text)',position:'relative'}}><div style={{position:'absolute',top:'20px',right:'24px',fontSize:'10px',letterSpacing:'0.2em',color:'var(--text-muted)'}}>{t.version}</div><div style={{textAlign:'center',marginBottom:'28px'}}><div style={{margin:'0 auto 16px'}}><Logo size={56}/></div><div className="font-display" style={{fontSize:'12px',letterSpacing:'0.3em',color:'var(--text-muted)'}}>{t.appName.toUpperCase()}</div></div><div style={{border:'1px solid var(--glass-border)',padding:'20px',marginBottom:'24px',borderRadius:'var(--radius)'}}><div style={{fontSize:'10px',letterSpacing:'0.2em',color:'var(--text-muted)',marginBottom:'8px'}}>{t.claimUnderTest.toUpperCase()}</div><div className="font-body" style={{fontStyle:'italic',fontSize:'18px',color:'var(--text)',lineHeight:1.5}}>"{claim}"</div></div><div style={{background:isK?'var(--success)':'var(--danger)',color:'#fff',padding:'24px',textAlign:'center',marginBottom:'24px',borderRadius:'var(--radius)'}}><div style={{fontSize:'10px',letterSpacing:'0.2em',opacity:0.85,marginBottom:'8px'}}>{t.verdict.toUpperCase()}</div><div className="font-display" style={{fontSize:'22px',letterSpacing:'0.1em'}}>{result.overall_verdict}</div></div><div style={{display:'flex',flexDirection:'column',gap:'12px',marginBottom:'24px'}}>{PK.map((k,i)=>{const d=result[k];const c=sc(d.status);return <div key={k} className="glass" style={{padding:'16px',borderRadius:'var(--radius)'}}><div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'8px'}}><span className="font-display" style={{fontSize:'15px',color:'var(--text)'}}>{t.principleLabels[i]}</span><span style={{fontSize:'10px',letterSpacing:'0.15em',color:c.c,background:c.c+'15',border:`1px solid ${c.c}`,padding:'4px 12px',borderRadius:'var(--radius)'}}>{d.status_label||d.status}</span></div><p className="font-body" style={{fontSize:'15px',color:'var(--text-muted)',lineHeight:1.6}}>{d.justification}</p></div>;})}</div><div style={{borderTop:'1px solid var(--glass-border)',paddingTop:'20px',textAlign:'center'}}><p className="font-body" style={{fontStyle:'italic',fontSize:'15px',color:'var(--text-muted)',lineHeight:1.6}}>{result.conclusion}</p><div style={{fontSize:'10px',letterSpacing:'0.2em',color:'var(--text-muted)',marginTop:'16px'}}>@structural.microscope · {t.version}</div></div></div>; };

export default function App() {
  const [lang,setLang] = useState(()=>localStorage.getItem('sm_lang')||'en');
  const [themeKey,setThemeKey] = useState(()=>localStorage.getItem('sm_theme')||'athenian');
  const [session,setSession] = useState(null);
  const [authScreen,setAuthScreen] = useState('login');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [authError,setAuthError] = useState('');
  const [authSuccess,setAuthSuccess] = useState('');
  const [showLang,setShowLang] = useState(false);
  const [showTheme,setShowTheme] = useState(false);
  const [showSettings,setShowSettings] = useState(false);
  const [showPhilosophy,setShowPhilosophy] = useState(false);
  const [screen,setScreen] = useState('welcome');
  const [claim,setClaim] = useState('');
  const [result,setResult] = useState(null);
  const [error,setError] = useState('');
const [smResult,setSmResult] = useState(null);
  const handleSMAnalyze = async () => { if (!claim) return; setSmLoading(true); setSmResult(null); try { const r = await analyzeClaim(claim); setSmResult(r); } catch(e) { console.error(e); } finally { setSmLoading(false); } };
  const [smLoading,setSmLoading] = useState(false);
  const [activePrinciple,setActivePrinciple] = useState(null);
  const [activeCat,setActiveCat] = useState(null);
  const [activeGiant,setActiveGiant] = useState(null);
  const [scanningIndex,setScanningIndex] = useState(-1);
  const [history,setHistory] = useState([]);
  const [isExporting,setIsExporting] = useState(false);
  const cardRef = useRef(null);
  const t = translations[lang]||translations.en;
  const a = getAuthStr(lang);
  const langName = (languages.find(l=>l.code===lang)||languages[0]).name;

  useEffect(()=>{document.documentElement.setAttribute('data-theme',themeKey);localStorage.setItem('sm_theme',themeKey);},[themeKey]);
  useEffect(()=>{localStorage.setItem('sm_lang',lang);},[lang]);
  useEffect(()=>{const s=localStorage.getItem('sm_history');if(s)setHistory(JSON.parse(s));},[]);
  useEffect(()=>{const {data:{subscription}} = supabase.auth.onAuthStateChange((event,sess)=>{if(sess){setSession({email:sess.user.email,id:sess.user.id});}else{setSession(null);}});supabase.auth.getSession().then(({data:{session:sess}})=>{if(sess)setSession({email:sess.user.email,id:sess.user.id});});return ()=>subscription.unsubscribe();},[]);

  const handleRegister = async () => {
    setAuthError('');setAuthSuccess('');
    if(!email.includes('@')){setAuthError(a.invalidEmail);return;}
    if(password.length<6){setAuthError(a.passwordShort);return;}
    const {error} = await supabase.auth.signUp({email,password});
    if(error){setAuthError(error.message);}else{setAuthSuccess(a.checkEmail);}
  };
  const handleLogin = async () => {
    setAuthError('');setAuthSuccess('');
    if(!email.includes('@')){setAuthError(a.invalidEmail);return;}
    const {error} = await supabase.auth.signInWithPassword({email,password});
    if(error){setAuthError(error.message==='Invalid login credentials'?a.wrongPassword:error.message);}
  };
  const handleLogout = async () => {await supabase.auth.signOut();setSession(null);setScreen('welcome');setEmail('');setPassword('');};
  const changeLang = c => { setLang(c); setShowLang(false); };
  const changeTheme = k => { setThemeKey(k); setShowTheme(false); };
  const goTo = (s) => { setScreen(s); window.scrollTo(0,0); };
        <button onClick={handleSMAnalyze} disabled={smLoading} className="w-full btn-outline py-3 text-sm tracking-[0.2em] mb-4">{smLoading ? "Анализ..." : "AI Анализ (Qwen)"}</button>
        {smResult && <div className="glass p-4 mb-6"><div className="text-[10px] tracking-[0.3em] mb-2" style={{color:"var(--accent)"}}>AI ANALYSIS</div><p className="font-body text-sm" style={{color:"var(--text)"}}>{smResult.context}</p><p className="font-body text-sm mt-2" style={{color:"var(--text-muted)"}}>{smResult.hypotheses}</p><pre className="font-body text-xs mt-3 p-3" style={{background:"var(--bg)",borderRadius:"var(--radius)",color:"var(--text)"}}>{smResult.analysis}</pre><p className="font-body text-sm mt-3" style={{color:"var(--text)"}}>{smResult.conclusion}</p><div className="text-xs mt-2" style={{color:"var(--accent)"}}>Confidence: {smResult.confidence}%</div></div>}
  const handleTest = async () => {
    if(!claim.trim()){setError('Enter a claim.');return;}
    if(!API_KEY){setError('API key not found');return;}
    setScreen('processing');setError('');setScanningIndex(0);
    const si = setInterval(()=>setScanningIndex(p=>p>=4?(clearInterval(si),4):p+1),800);
    try {
      const r = await fetch(API_URL,{method:'POST',headers:{'Authorization':`Bearer ${API_KEY}`,'Content-Type':'application/json','HTTP-Referer':window.location.href,'X-Title':'Structural Microscope'},body:JSON.stringify({model:'deepseek/deepseek-chat',messages:[{role:'system',content:getPrompt(langName)},{role:'user',content:`Claim: "${claim}"`}],temperature:0.3})});
      const d = await r.json();
      if(d.error)throw new Error('API: '+d.error.message);
      const raw = d.choices[0].message.content;
      const s = raw.indexOf('{'), e = raw.lastIndexOf('}');
      if(s===-1||e===-1)throw new Error('No JSON');
      const p = JSON.parse(raw.slice(s,e+1));
      const v = validate(p); if(v)throw new Error(v);
      setResult(p);setScanningIndex(5);
      const nh = [{claim,verdict:p.overall_verdict,color:p.verdict_color,date:new Date().toISOString()},...history];
      setHistory(nh);localStorage.setItem('sm_history',JSON.stringify(nh));
      setTimeout(()=>setScreen('results'),500);
    } catch(err){setError(err.message);setScreen('input');}
  };
  const handleDownload = async () => { if(!cardRef.current)return; setIsExporting(true); try{const c=await html2canvas(cardRef.current,{backgroundColor:'var(--bg-solid)',scale:2,useCORS:true});const lk=document.createElement('a');lk.download=`microscope-${Date.now()}.png`;lk.href=c.toDataURL('image/png');lk.click();}catch(e){console.error(e);} setIsExporting(false); };
  const handleShare = async () => { if(!cardRef.current)return; setIsExporting(true); try{const c=await html2canvas(cardRef.current,{backgroundColor:'var(--bg-solid)',scale:2});c.toBlob(async b=>{const f=new File([b],'microscope-result.png',{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Structural Microscope',text:result.overall_verdict});}else{handleDownload();} setIsExporting(false);});}catch(e){setIsExporting(false);} };
  const clearHistory = () => { setHistory([]); localStorage.removeItem('sm_history'); };
  const resetAll = () => { localStorage.clear(); supabase.auth.signOut(); window.location.reload(); };

  const principleLabels = t.principleLabels || ['Identity','Non-Contradiction','Causality','Finality','Order'];
  const cats = Object.keys(t.categories);
  const giants = Object.keys(t.giants);

  if(!session){
    return <div className="flex items-center justify-center p-6" style={{minHeight:'100vh'}}>
      <div className="glass p-8 sm:p-10 max-w-md w-full animate-fade-up">
        <div style={{textAlign:'center',marginBottom:'24px'}}><Logo size={64}/></div>
        <h1 className="font-display text-2xl text-center mb-2" style={{color:'var(--text)'}}>{t.appName}</h1>
        <p className="font-body text-center text-sm mb-8" style={{color:'var(--text-muted)'}}>{authScreen==='login'?a.signIn:a.createAccount}</p>
        {authScreen==='register'?(<>
          <InputField label={a.email} type="email" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleRegister()} placeholder="you@example.com"/>
          <InputField label={a.password} type="password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleRegister()}/>
          {authError&&<p className="text-sm mb-4 text-center" style={{color:'var(--danger)'}}>{authError}</p>}
          {authSuccess&&<p className="text-sm mb-4 text-center" style={{color:'var(--success)'}}>{authSuccess}</p>}
          <button onClick={handleRegister} className="w-full btn-luxury py-3 text-sm tracking-[0.2em] mb-4">{a.createAccount}</button>
          <p className="text-center text-xs" style={{color:'var(--text-muted)'}}>{a.hasAccount} <button onClick={()=>{setAuthScreen('login');setAuthError('');setAuthSuccess('');}} className="underline" style={{color:'var(--accent)'}}>{a.signIn}</button></p>
        </>):(<>
          <InputField label={a.email} type="email" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleLogin()} placeholder="you@example.com"/>
          <InputField label={a.password} type="password" value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==='Enter'&&handleLogin()}/>
          {authError&&<p className="text-sm mb-4 text-center" style={{color:'var(--danger)'}}>{authError}</p>}
          {authSuccess&&<p className="text-sm mb-4 text-center" style={{color:'var(--success)'}}>{authSuccess}</p>}
          <button onClick={handleLogin} className="w-full btn-luxury py-3 text-sm tracking-[0.2em] mb-4">{a.signIn}</button>
          <p className="text-center text-xs" style={{color:'var(--text-muted)'}}>{a.noAccount} <button onClick={()=>{setAuthScreen('register');setAuthError('');setAuthSuccess('');}} className="underline" style={{color:'var(--accent)'}}>{a.register}</button></p>
        </>)}
        <div className="flex justify-center gap-2 mt-6 pt-6" style={{borderTop:'1px solid var(--glass-border)'}}>
          <button onClick={()=>setShowLang(true)} className="btn-outline px-3 py-1 text-[10px] tracking-wider">{langName.toUpperCase()}</button>
          <button onClick={()=>setShowTheme(true)} className="btn-outline px-3 py-1 text-[10px] tracking-wider">◐ DESIGN</button>
        </div>
      </div>
      {showLang&&<LangModal cur={lang} on={changeLang} off={()=>setShowLang(false)} t={t}/>}
      {showTheme&&<ThemeModal cur={themeKey} on={changeTheme} off={()=>setShowTheme(false)} t={t}/>}
    </div>;
  }

  const navButtons = [
    {key:'library',label:t.navLibrary,icon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',action:()=>goTo('welcome')},
    {key:'diagnostics',label:t.navDiagnostics,icon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>',action:()=>goTo('input')},
    {key:'search',label:t.navSearch,icon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>',action:()=>goTo('input')},
    {key:'account',label:a.account,icon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',action:()=>setShowSettings(true)}
  ];

  return <>
    <header className="app-header"><div className="flex items-center gap-3"><Logo size={22}/><div className="font-display text-xs tracking-[0.2em]" style={{color:'var(--text)'}}>{t.appName.toUpperCase()}</div></div><div className="flex gap-2"><button onClick={()=>setShowTheme(true)} className="btn-outline px-3 py-2 text-[10px] tracking-wider">◐</button><button onClick={()=>setShowLang(true)} className="btn-outline px-3 py-2 text-[10px] tracking-wider">{langName.toUpperCase()}</button></div></header>
    <nav className="app-nav">{navButtons.map(i=><button key={i.key} onClick={i.action}><span dangerouslySetInnerHTML={{__html:i.icon}}/><span>{i.label}</span></button>)}</nav>
    {showLang&&<LangModal cur={lang} on={changeLang} off={()=>setShowLang(false)} t={t}/>}
    {showTheme&&<ThemeModal cur={themeKey} on={changeTheme} off={()=>setShowTheme(false)} t={t}/>}
    {showSettings&&<SettingsModal user={session} onClose={()=>setShowSettings(false)} onLogout={handleLogout} onClearHistory={clearHistory} onResetAll={resetAll} onThemeChange={changeTheme} onLangChange={changeLang} themeKey={themeKey} lang={lang} a={a} t={t}/>}
    {showPhilosophy&&<PhilosophyModal off={()=>setShowPhilosophy(false)} t={t}/>}
    {activePrinciple&&<PrinModal p={activePrinciple} off={()=>setActivePrinciple(null)} t={t}/>}
    {activeCat&&<CatModal cat={activeCat} off={()=>setActiveCat(null)} t={t}/>}
    {activeGiant&&<GiantModal giant={activeGiant} off={()=>setActiveGiant(null)} t={t}/>}
    <main>
    {screen==='welcome'&&<div className="flex items-center justify-center p-6" style={{minHeight:'calc(100vh - 152px)'}}><div className="glass p-10 max-w-2xl w-full text-center animate-fade-up"><div style={{margin:'0 auto 24px'}}><Logo size={88}/></div><div className="text-[10px] tracking-[0.3em] mb-4" style={{color:'var(--text-muted)'}}>{t.subtitle.toUpperCase()} · {t.version}</div><h1 className="font-display mb-6" style={{color:'var(--text)',fontSize:'clamp(2rem,5vw,3.5rem)',letterSpacing:'0.05em',lineHeight:1.1}}>{t.appName}</h1><p className="font-body text-lg leading-relaxed mb-8" style={{color:'var(--text-muted)'}}>{t.welcomeText}</p><button onClick={()=>goTo('input')} className="btn-luxury px-12 py-4 text-sm tracking-[0.2em] mb-4">{t.enter}</button><br/><button onClick={()=>setShowPhilosophy(true)} className="btn-outline px-8 py-3 text-xs tracking-[0.2em]">◉ {t.philosophyLabel}</button></div></div>}
    {screen==='input'&&<div className="p-6"><div className="max-w-3xl mx-auto">
      <button onClick={()=>goTo('welcome')} className="btn-outline px-4 py-2 text-xs tracking-wider mb-6">← {t.navLibrary.toUpperCase()}</button>
      <div className="glass p-6 mb-6 animate-fade-up"><h2 className="font-display text-2xl mb-4" style={{color:'var(--text)'}}>{t.diagnostic}</h2><textarea value={claim} onChange={e=>setClaim(e.target.value)} placeholder={t.placeholder} className="w-full h-32 p-4 focus:outline-none font-body text-lg resize-none" style={{background:'transparent',border:'1px solid var(--glass-border)',color:'var(--text)',borderRadius:'var(--radius)'}}/></div>
      {error&&<div className="p-4 mb-6 text-sm" style={{background:'var(--danger)20',border:'1px solid var(--danger)',color:'var(--danger)',borderRadius:'var(--radius)'}}>ERROR: {error}</div>}
        <button onClick={handleSMAnalyze} disabled={smLoading} className="w-full btn-outline py-3 text-sm tracking-[0.2em] mb-4">{smLoading ? "Анализ..." : "AI Анализ (Qwen)"}</button>
        {smResult && <div className="glass p-4 mb-6"><div className="text-[10px] tracking-[0.3em] mb-2" style={{color:"var(--accent)"}}>AI ANALYSIS</div><p className="font-body text-sm" style={{color:"var(--text)"}}>{smResult.context}</p><p className="font-body text-sm mt-2" style={{color:"var(--text-muted)"}}>{smResult.hypotheses}</p><pre className="font-body text-xs mt-3 p-3" style={{background:"var(--bg)",borderRadius:"var(--radius)",color:"var(--text)"}}>{smResult.analysis}</pre><p className="font-body text-sm mt-3" style={{color:"var(--text)"}}>{smResult.conclusion}</p><div className="text-xs mt-2" style={{color:"var(--accent)"}}>Confidence: {smResult.confidence}%</div></div>}
      <button onClick={handleTest} className="w-full btn-luxury py-4 text-sm tracking-[0.2em] mb-8 animate-fade-up">{t.runDiagnostic}</button>
      <div className="text-[10px] tracking-[0.3em] mb-4" style={{color:'var(--text-muted)'}}>{t.fundamentalsLabel}</div>
      <div className="space-y-3 mb-8">{PK.map((k,idx)=><button key={k} onClick={()=>setActivePrinciple(k)} className="glass w-full p-5 flex items-center justify-between animate-fade-up" style={{animationDelay:`${idx*0.08}s`}}><div className="flex items-center gap-4"><div className="w-10 h-10 flex items-center justify-center font-display text-lg" style={{color:'var(--accent)',border:'1px solid var(--glass-border)',borderRadius:'var(--radius)'}}>{String(idx+1).padStart(2,'0')}</div><div className="text-left"><div className="font-display text-base" style={{color:'var(--text)'}}>{principleLabels[idx]}</div></div></div><div className="text-2xl" style={{color:'var(--accent)'}}>›</div></button>)}</div>
      <div className="text-[10px] tracking-[0.3em] mb-4" style={{color:'var(--text-muted)'}}>{t.categoriesLabel}</div>
      <div className="grid grid-cols-2 gap-3 mb-8">{cats.map((c,i)=><button key={c} onClick={()=>setActiveCat(c)} className="glass p-4 text-left animate-fade-up" style={{animationDelay:`${i*0.05}s`}}><div className="font-display text-base" style={{color:'var(--text)',textTransform:'uppercase',letterSpacing:'0.05em'}}>{t.categories[c]}</div><div className="font-body text-sm mt-2" style={{color:'var(--text-muted)',lineHeight:1.5}}>{t.categoryDesc[c]}</div></button>)}</div>
      <div className="text-[10px] tracking-[0.3em] mb-4" style={{color:'var(--text-muted)'}}>{t.giantsLabel}</div>
      <div className="space-y-3">{giants.map((g,i)=><button key={g} onClick={()=>setActiveGiant(g)} className="glass w-full p-5 flex items-center justify-between animate-fade-up" style={{animationDelay:`${i*0.05}s`}}><div className="flex items-center gap-4"><div className="w-12 h-12 flex items-center justify-center font-display text-xl" style={{color:'var(--accent)',border:'1px solid var(--glass-border)',borderRadius:'50%'}}>{t.giants[g].charAt(0)}</div><div className="text-left"><div className="font-display text-base" style={{color:'var(--text)'}}>{t.giants[g]}</div><div className="font-body text-xs mt-1" style={{color:'var(--text-muted)',fontStyle:'italic'}}>"{t.giantAxioms[g].slice(0,60)}..."</div></div></div><div className="text-2xl" style={{color:'var(--accent)'}}>›</div></button>)}</div>
    </div></div>}
    {screen==='processing'&&<div className="flex items-center justify-center p-6" style={{minHeight:'calc(100vh - 152px)'}}><div className="max-w-3xl w-full text-center animate-fade"><div className="text-[10px] tracking-[0.3em] mb-4" style={{color:'var(--text-muted)'}}>{t.processing.toUpperCase()}</div><p className="font-body text-xl mb-12" style={{color:'var(--text-muted)'}}>{t.testing}</p><div className="space-y-3 mb-10">{principleLabels.map((l,idx)=><div key={idx} className={`glass py-4 text-sm tracking-wider ${idx<=scanningIndex?'btn-luxury':''}`} style={{opacity:idx<=scanningIndex?1:0.4}}>{l}</div>)}</div><div className="text-xs" style={{color:'var(--text-muted)'}}>{t.scanProgress}: {Math.min((scanningIndex/5)*100,100).toFixed(0)}%</div></div></div>}
    {screen==='results'&&result&&<div className="p-6"><div className="max-w-3xl mx-auto"><div className="text-[10px] tracking-[0.3em] mb-6" style={{color:'var(--text-muted)'}}>{t.diagnosticComplete.toUpperCase()}</div><div className="flex justify-center mb-8 animate-fade-up"><ResultCard claim={claim} result={result} ref={cardRef} t={t}/></div><div className="grid grid-cols-2 gap-3 mb-12 animate-fade-up"><button onClick={handleShare} disabled={isExporting} className="btn-luxury py-4 text-sm tracking-[0.2em] disabled:opacity-50">{isExporting?'...':t.generateImage}</button><button onClick={()=>{setClaim('');setResult(null);goTo('input');}} className="btn-outline py-4 text-sm tracking-[0.2em]">{t.newDiagnostic}</button></div><div style={{borderTop:'1px solid var(--glass-border)',paddingTop:'32px'}}><div className="text-[10px] tracking-[0.3em] mb-4" style={{color:'var(--text-muted)'}}>{t.archive.toUpperCase()}</div>{history.length===0?<p className="text-sm" style={{color:'var(--text-muted)'}}>{t.noHistory}</p>:<div className="space-y-2">{history.slice(0,8).map((e,i)=><div key={i} className="glass p-4 flex items-center justify-between animate-fade-up" style={{animationDelay:`${i*0.05}s`}}><div className="flex-1 min-w-0"><div className="font-body truncate" style={{color:'var(--text)'}}>{e.claim}</div><div className="text-[10px] mt-1" style={{color:'var(--text-muted)'}}>{new Date(e.date).toLocaleDateString()}</div></div><div className="text-[10px] tracking-wider ml-4 px-3 py-1" style={{color:e.color==='green'?'var(--success)':'var(--danger)',border:`1px solid ${e.color==='green'?'var(--success)':'var(--danger)'}`,borderRadius:'var(--radius)'}}>{e.verdict.split(' ')[0]}</div></div>)}</div>}</div></div></div>}
    </main>
  </>;
}
