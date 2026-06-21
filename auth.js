// ===================== Safe Storage Wrapper =====================
// Preventing SecurityErrors inside sandboxed iframes or localized file:// URLs
if (typeof window.SafeStorage === 'undefined') {
  window.SafeStorage = {
    _getMap: function() {
      try {
        return JSON.parse(window.name) || {};
      } catch (e) {
        return {};
      }
    },
    _setMap: function(map) {
      try {
        window.name = JSON.stringify(map);
      } catch (e) {}
    },
    getItem: function(key) {
      try {
        const val = localStorage.getItem(key);
        if (val !== null) return val;
      } catch (e) {}
      // Fallback to window.name
      return this._getMap()[key] || null;
    },
    setItem: function(key, val) {
      try {
        localStorage.setItem(key, val);
      } catch (e) {}
      // Mirror to window.name for persistence inside sandboxed iframes
      const map = this._getMap();
      map[key] = val;
      this._setMap(map);
    },
    removeItem: function(key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {}
      const map = this._getMap();
      delete map[key];
      this._setMap(map);
    }
  };
}

// Global variable configurations (Safe from re-declarations)
var AUTH_KEY = AUTH_KEY || 'ibnabbas_users';
var SESSION_KEY = SESSION_KEY || 'ibnabbas_session';
var PROG_KEY = PROG_KEY || 'ibnabbas_progress';

if (typeof window._read === 'undefined') {
  window._read = function(k,def){
    try {
      const val = SafeStorage.getItem(k); 
      return val ? JSON.parse(val) : def;
    } catch(e) {
      return def;
    }
  };
}

if (typeof window._write === 'undefined') {
  window._write = function(k,v){
    try {
      SafeStorage.setItem(k,JSON.stringify(v));
    } catch(e) {}
  };
}

// تهيئة حسابات تجريبية أول مرة
if (typeof window.seedUsers === 'undefined') {
  window.seedUsers = function(){
    let users=_read(AUTH_KEY,null);
    if(!users){
      users=[
        {name:"طالب تجريبي", email:"student@ibnabbas.edu", pass:"123456", role:"student", gender:"طالب"},
        {name:"الشيخ أبو الوليد محمد الحمصي", email:"teacher@ibnabbas.edu", pass:"123456", role:"teacher", gender:"معلم"},
        {name:"إدارة المعهد", email:"admin@ibnabbas.edu", pass:"123456", role:"admin", gender:"مدير"}
      ];
      _write(AUTH_KEY,users);
      // طلاب وهميون للوحة المعلم/المدير
      _write('ibnabbas_roster',[
        {name:"عبد الرحمن خالد", email:"a.khaled@mail.com", year:1, done:6, gender:"طالب"},
        {name:"محمد أنس", email:"m.anas@mail.com", year:1, done:3, gender:"طالب"},
        {name:"فاطمة الزهراء", email:"f.zahra@mail.com", year:2, done:11, gender:"طالبة"},
        {name:"يوسف العلي", email:"y.ali@mail.com", year:3, done:21, gender:"طالب"},
        {name:"عائشة بنت سعد", email:"a.saad@mail.com", year:2, done:14, gender:"طالبة"}
      ]);
    }
    return users;
  };
}

if (typeof window.currentUser === 'undefined') {
  window.currentUser = function(){return _read(SESSION_KEY,null);};
}

if (typeof window.logout === 'undefined') {
  window.logout = function(){
    try {
      SafeStorage.removeItem(SESSION_KEY);
      location.href='index.html';
    } catch(e) {
      location.href='login.html';
    }
  };
}

if (typeof window.registerUser === 'undefined') {
  window.registerUser = function(o){
    let users=seedUsers();
    if(users.some(u=>u.email===o.email.toLowerCase())) return {ok:false,msg:"هذا البريد مسجّل مسبقاً. جرّب تسجيل الدخول."};
    const u={name:o.name,email:o.email.toLowerCase(),pass:o.pass,role:o.role,gender:o.gender||""};
    users.push(u); _write(AUTH_KEY,users);
    _write(SESSION_KEY,{name:u.name,email:u.email,role:u.role,gender:u.gender});
    return {ok:true};
  };
}

if (typeof window.loginUser === 'undefined') {
  window.loginUser = function(email,pass,role){
    const users=seedUsers();
    const u=users.find(x=>x.email===email.toLowerCase()&&x.pass===pass);
    if(!u) return {ok:false,msg:"البريد أو كلمة المرور غير صحيحة."};
    if(role&&u.role!==role) return {ok:false,msg:"نوع الحساب لا يطابق الصلاحية المختارة."};
    _write(SESSION_KEY,{name:u.name,email:u.email,role:u.role,gender:u.gender});
    return {ok:true,role:u.role};
  };
}

// ---- تقدّم الطالب في المقررات ----
if (typeof window.getProgress === 'undefined') {
  window.getProgress = function(){return _read(PROG_KEY,{});};
}

if (typeof window.setCourseProgress === 'undefined') {
  window.setCourseProgress = function(id,pct){const p=getProgress();p[id]=pct;_write(PROG_KEY,p);};
}

// ===================== الوضع الليلي =====================
if (typeof window.applyTheme === 'undefined') {
  window.applyTheme = function(){
    const saved=localStorage.getItem('ibnabbas_theme');
    const dark = saved? saved==='dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark',dark);
    const b=document.getElementById('themeBtn'); if(b) b.textContent=dark?'☀️':'🌙';
  };
}

if (typeof window.toggleTheme === 'undefined') {
  window.toggleTheme = function(){
    const dark=!document.documentElement.classList.contains('dark');
    localStorage.setItem('ibnabbas_theme',dark?'dark':'light');
    applyTheme();
  };
}

// ===================== إدارة عناصر القائمة علوياً =====================
if (typeof window.injectNavControls === 'undefined') {
  window.injectNavControls = function(){
    const menu=document.getElementById('mainMenu'); if(!menu) return;
    const u=currentUser();

    // Find the static login element or create it
    let loginA = menu.querySelector('.nav-login-btn');
    if(!loginA) {
      loginA = document.createElement('a');
      loginA.className = 'nav-login-btn';
      const reg = menu.querySelector('a[href="register.html"].cta-btn');
      if(reg) menu.insertBefore(loginA, reg);
      else menu.appendChild(loginA);
    }

    const regBtn = menu.querySelector('a[href="register.html"].cta-btn') || menu.querySelector('a[href="signup.html"].cta-btn');

    if(u){
      loginA.href='dashboard.html';
      loginA.textContent='لوحة التحكم';
      loginA.className='nav-login-btn logged-in-btn';

      if(regBtn) {
        regBtn.href='#';
        regBtn.textContent='تسجيل الخروج';
        regBtn.onclick=function(e){e.preventDefault(); logout();};
        regBtn.style.background='#b23b3b';
        regBtn.style.borderColor='#b23b3b';
      }
    } else {
      loginA.href='login.html';
      loginA.textContent='تسجيل الدخول';
      loginA.classList.remove('logged-in-btn');

      if(regBtn) {
        regBtn.href='register.html';
        regBtn.textContent='سجّل الآن';
        regBtn.onclick=null;
        regBtn.style.background='';
        regBtn.style.borderColor='';
      }
    }

    let tb = document.getElementById('themeBtn');
    if(!tb) {
      tb=document.createElement('button');
      tb.id='themeBtn';tb.className='theme-toggle';tb.type='button';tb.title='الوضع الليلي/النهاري';
      tb.onclick=toggleTheme;tb.textContent='🌙';
      menu.appendChild(tb);
    }
  };
}

document.addEventListener('DOMContentLoaded',function(){
  seedUsers();
  applyTheme();
  injectNavControls();
});
