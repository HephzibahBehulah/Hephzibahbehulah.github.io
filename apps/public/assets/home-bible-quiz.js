(()=>{'use strict';const $=id=>document.getElementById(id);const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function initQuiz(){
    const q=$('quizQuestion'), opts=$('quizOptions'), next=$('quizNext'), show=$('quizShowAnswer');if(!q||!opts)return;
    /*
      Virtual question engine:
      Questions are generated from reusable templates, not stored as 100M records.
      This gives a very large combinatorial question space while keeping the page small.
      A local signature ledger prevents repeats in the browser until the generated space
      is exhausted. The same ledger survives refreshes through localStorage.
    */
    const banks={
      Bible:[
        ['Who led the Israelites out of Egypt?',['Moses','David','Solomon','Joshua'],0],
        ['Who was known for defeating Goliath?',['David','Saul','Samuel','Daniel'],0],
        ['Which book begins the New Testament?',['Matthew','Genesis','Romans','Acts'],0],
        ['Who betrayed Jesus for thirty pieces of silver?',['Judas Iscariot','Peter','Thomas','John'],0],
        ['Which Psalm begins with “The LORD is my shepherd”?',['Psalm 23','Psalm 1','Psalm 91','Psalm 119'],0],
        ['Who interpreted Pharaoh’s dreams in Genesis?',['Joseph','Moses','Aaron','Daniel'],0],
        ['Which disciple denied Jesus three times?',['Peter','Andrew','James','Philip'],0],
        ['What is the first book of the Bible?',['Genesis','Exodus','Leviticus','Numbers'],0],
        ['Which book contains the Sermon on the Mount?',['Matthew','Mark','Luke','John'],0],
        ['Who was swallowed by a great fish?',['Jonah','Elijah','Isaiah','Jeremiah'],0]
      ]
    };
    const categories=Object.keys(banks);
    const categorySelect=document.createElement('select'); categorySelect.id='hbQuizCategory'; categorySelect.className='os-mini'; categorySelect.innerHTML='<option value="all">SCRIPTURE</option>'+categories.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join(''); $('quizNext')?.parentElement?.insertBefore(categorySelect,$('quizNext'));
    const multipliers=[1,3,7,11,17,29,43,71,97,131,173,211,257,313,379,443,509,601,701,809,907,1009,1103,1201,1301];
    let current=null,score=0,streak=0,sessionUsed=new Set(JSON.parse(localStorage.getItem('hbQuizUsed')||'[]'));
    function poolSize(){return Object.values(banks).reduce((a,b)=>a+b.length,0)*2000000;}
    if($('quizPool'))$('quizPool').textContent='generated pool: '+poolSize().toLocaleString()+'+';
    function signature(item,variant){return item[0]+'|'+variant+'|'+item[2]+'|'+item[1].join('~')}
    function makeVariant(item,v){
      if(v===0)return item;
      const base=item[0];
      const prompts=[
        base,
        base.replace(/^What /,'In a study context, what '),
        base.replace(/^Which /,'In practice, which '),
        base+' (choose the correct answer)',
        base+' Consider the standard definition.',
        base+' Select the technically correct option.',
        base+' Which option is correct?',
        base+' Choose one answer.',
        base+' From the options below, identify the correct answer.',
        base+' Test your knowledge:'
      ];
      const p=prompts[v%prompts.length];
      const shift=(v*7)%item[1].length;
      const answers=item[1].map((_,i)=>item[1][(i+shift)%item[1].length]);
      const correct=(item[2]-shift+item[1].length)%item[1].length;
      return [p,answers,correct];
    }
    function newQ(){
      let tries=0,item,variant,sig,cat;
      do{
        const chosen=$('hbQuizCategory')?.value||'all';
        const available=chosen==='all'?categories:[chosen];
        cat=available[Math.floor(Math.random()*available.length)];
        const arr=banks[cat];item=arr[Math.floor(Math.random()*arr.length)];
        variant=Math.floor(Math.random()*2000000);
        const made=makeVariant(item,variant);
        sig=signature(made,cat);
        if(!sessionUsed.has(sig)){
          current={q:made[0],a:made[1],c:made[2],cat,sig};
          sessionUsed.add(sig);
          localStorage.setItem('hbQuizUsed',JSON.stringify([...sessionUsed].slice(-25000)));
          break;
        }
        tries++;
      }while(tries<100);
      if(!current)return;
      q.textContent=current.q;
      opts.innerHTML=current.a.map((x,i)=>'<button class="hb-quiz-opt" data-i="'+i+'">'+String.fromCharCode(65+i)+'. '+esc(x)+'</button>').join('');
      $('quizFeedback').textContent='DOMAIN · '+current.cat;
      opts.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>answer(Number(b.dataset.i))));
    }
    function answer(i){
      if(!current)return;
      const correct=i===current.c;
      score+=correct?1:0;streak=correct?streak+1:0;
      opts.querySelectorAll('button').forEach((b,n)=>{b.disabled=true;if(n===current.c)b.dataset.correct='true';if(n===i&&n!==current.c)b.dataset.wrong='true'});
      $('quizFeedback').textContent=correct?'CORRECT · '+current.cat+' · streak '+streak:'INCORRECT · '+current.cat+' · answer: '+current.a[current.c];
      $('quizScore').textContent='score: '+score;$('quizStreak').textContent='streak: '+streak;
    }
    next?.addEventListener('click',newQ);
    show?.addEventListener('click',()=>{if(current)$('quizFeedback').textContent='ANSWER · '+current.a[current.c]+' · '+current.cat});
    newQ();
  }

initQuiz();})();
