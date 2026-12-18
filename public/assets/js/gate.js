(function(){
  const KEY = "takumi_gate_step_v2"; // session
  const getStep = () => {
    try { return parseInt(sessionStorage.getItem(KEY) || "0", 10) || 0; } catch(e){ return 0; }
  };
  const setStep = (n) => { try { sessionStorage.setItem(KEY, String(n)); } catch(e){} };

  // Back-page entry effect: full blackout then gradual reveal
  function runBackEntryEffectIfNeeded(){
    try {
      const isBack = (document.body && document.body.classList && document.body.classList.contains("back")) || /(^|\/)(back(\.html)?)(\/|$)/.test(location.pathname);
      if(!isBack) return;
      const flag = sessionStorage.getItem("enter_back_blackout_fx");
      if(!flag) return;
      sessionStorage.removeItem("enter_back_blackout_fx");
      // Create overlay
      const ov = document.createElement("div");
      ov.className = "back-entry-overlay";
      document.documentElement.appendChild(ov);
      // Force reflow then animate out
      requestAnimationFrame(() => {
        ov.classList.add("reveal");
        // Remove after animation completes
        setTimeout(() => {
          ov.remove();
        }, 2200);
      });
    } catch(e){}
  }

  // Run ASAP (before other interactions)
  if(document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runBackEntryEffectIfNeeded);
  } else {
    runBackEntryEffectIfNeeded();
  }


  function triggerCollapseAndGo(targetUrl){
    // Prevent double trigger
    if(document.body.classList.contains("front-collapse")) return;
    document.body.classList.add("front-collapse");
    // Overlay
    let ov = document.getElementById("collapseOverlay");
    if(!ov){
      ov = document.createElement("div");
      ov.id = "collapseOverlay";
      ov.innerHTML = '<div class="scan"></div><div class="noise"></div><div class="shards"></div>';
      document.body.appendChild(ov);
    }
    // Freeze scroll to sell the "break"
    try{
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      document.body.style.top = (-y) + "px";
      document.body.classList.add("collapse-freeze");
    }catch(e){}
    // Navigate after animation
    setTimeout(()=>{ try{ sessionStorage.setItem("enter_back_blackout_fx","1"); }catch(e){}
      window.location.href = targetUrl; }, 1100);
  }

  // Step 1: takumi icon click
  function bindProfile(){
    const img = document.getElementById("profileImg");
    if(!img) return;
    img.style.cursor = "pointer";
    img.addEventListener("click", () => {
      setStep(1);
      // subtle feedback: small shake class if exists
      try{ document.body.classList.add("gate-step1"); setTimeout(()=>document.body.classList.remove("gate-step1"), 250); }catch(e){}
    }, {passive:true});
  }

  // Step 2: BGM click (ON/OFF either)
  function bindBgm(){
    const btn = document.getElementById("bgmToggle");
    if(!btn) return;
    btn.addEventListener("click", () => {
      const s = getStep();
      if(s >= 1) setStep(2);
    }, {capture:true}); // capture so it fires even if other handlers stopPropagation
  }

  // Final step: click the large font button after the beer thumbnail.
  function bindFont(){
    document.addEventListener("click", (e) => {
      const t = e.target;
      if(!(t instanceof Element)) return;
      const btn = t.closest(".font-btn");
      if(!btn) return;
      if(btn.getAttribute("data-font") !== "lg") return;
      if(getStep() !== 3) return;
      setStep(0);
      triggerCollapseAndGo(new URL("back.html", location.href).href);
    }, true);
  }

  // Step 3: click the beer thumbnail (Aug 2024 post).
  function bindThumb(){
    const TARGET_POST_DATE = "2024-08";
    const TARGET_POST_ID = "2024-08-09";

    function goPost(id){
      if(!id) return;
      const url = new URL(location.href);
      // keep relative base
      const base = url.pathname.endsWith("/") ? url.pathname : url.pathname.replace(/[^\/]*$/, "");
      location.href = base + "post.html?id=" + encodeURIComponent(id);
    }

    document.addEventListener("click", (e) => {
      const t = e.target;
      if(!(t instanceof Element)) return;
      const thumb = t.closest(".thumb.gate-thumb");
      if(!thumb) return;

      const postId = thumb.getAttribute("data-post-id");
      const postDate = thumb.getAttribute("data-post-date");
      const s = getStep();
      const isTarget = (postDate === TARGET_POST_DATE) || (postId === TARGET_POST_ID);

      e.preventDefault();
      e.stopPropagation();
      if(s >= 2 && isTarget){
        setStep(3);
        return;
      }
      goPost(postId);
    }, true);

    // keyboard support
    document.addEventListener("keydown", (e) => {
      const active = document.activeElement;
      if(!(active instanceof Element)) return;
      if(!active.classList.contains("gate-thumb")) return;
      if(e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      active.click();
    });
  }

  bindProfile();
  bindBgm();
  bindThumb();
  bindFont();
})();
