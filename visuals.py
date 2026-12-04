"""Hero product visual and demo markup for the Brandsload homepage. {R} is replaced by build.py."""

MUG = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="20" y="30" width="46" height="46" rx="9" fill="var(--royal)"/><path d="M66 40h8a10 10 0 010 22h-8" fill="none" stroke="var(--royal)" stroke-width="7"/><rect x="20" y="30" width="46" height="9" rx="4" fill="var(--sky-300)"/><ellipse cx="43" cy="84" rx="26" ry="4" fill="rgba(11,31,58,.12)"/></svg>'
BAG = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 38c0-14 8-22 20-22s20 8 20 22" fill="none" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/><path d="M22 38h56l5 44a4 4 0 01-4 4H21a4 4 0 01-4-4z" fill="var(--sky-300)"/><rect x="36" y="52" width="28" height="8" rx="4" fill="var(--ink)" opacity=".85"/></svg>'
BOTTLE = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="42" y="10" width="16" height="12" rx="3" fill="var(--ink)"/><path d="M38 24h24v10c10 6 12 14 12 24v24a6 6 0 01-6 6H32a6 6 0 01-6-6V58c0-10 2-18 12-24z" fill="var(--royal)"/><rect x="34" y="52" width="32" height="20" rx="4" fill="#fff" opacity=".9"/></svg>'
CART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h3l2.2 11h10l2-8H7"/><circle cx="10" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>'

PRODUCTS = {"mug": ("Ceramic mug", "$24", MUG), "bag": ("Canvas tote", "$32", BAG), "bottle": ("Steel bottle", "$28", BOTTLE)}

HERO = f'''<div class="hv rv" role="img" aria-label="A sample store with a shoppable video and an AI assistant answering a customer question">
 <div class="hv-store">
  <div class="device-bar"><i></i><i></i><i></i><b>sample-store.com</b></div>
  <div class="hv-head"><b>Sample Store</b><span class="hv-cart">{CART}<i class="hv-badge">1</i></span></div>
  <div class="hv-grid">
   <div class="hv-prod"><div class="art">{MUG}</div><b>Ceramic mug</b><span class="num">$24</span></div>
   <div class="hv-prod"><div class="art">{BAG}</div><b>Canvas tote</b><span class="num">$32</span></div>
   <div class="hv-prod"><div class="art">{BOTTLE}</div><b>Steel bottle</b><span class="num">$28</span></div>
  </div>
 </div>
 <div class="hv-phone">
  <div class="hv-video"><div class="hv-scene"></div><div class="hv-art">{MUG}</div>
   <div class="hv-tag"><span><b>Ceramic mug</b><small class="num">$24</small></span><em>Add</em></div>
   <div class="hv-prog"><i></i></div></div>
 </div>
 <div class="hv-chat">
  <div class="msg u" dir="auto">Do you ship to Riyadh?</div>
  <div class="msg a" dir="auto">Yes. 3 to 5 days, free over $[amount].</div>
 </div>
 <div class="hv-label"><i></i>Sample store: video, checkout and AI assistant</div>
</div>'''


def demos():
    fallback = ""
    def panel(i, tid, title, text, kind, hidden):
        return f'''<div class="demo" id="d{i}" role="tabpanel" aria-labelledby="t{i}"{" hidden" if hidden else ""}>
 <div class="demo-copy"><h3>{title}</h3><p>{text}</p>
  <div class="demo-cta"><a class="btn btn-ghost btn-sm" href="{{R}}book.html" data-track="book_call" data-detail="demo-{kind}">Book a call</a></div>{fallback}</div>
 <div class="demo-stage" data-kind="{kind}"><div class="demo-idle"><div class="poster poster-{kind}" aria-hidden="true"></div><p>Loads only when you ask for it.</p><button class="btn btn-primary btn-sm" type="button" data-demo="{kind}">Try the demo</button></div></div></div>'''
    return f'''<div class="tabs" role="tablist" aria-label="Live demos">
<button class="tab" role="tab" id="t1" aria-selected="true" aria-controls="d1" type="button">AI assistant</button>
<button class="tab" role="tab" id="t2" aria-selected="false" aria-controls="d2" type="button">Shoppable store</button>
<button class="tab" role="tab" id="t3" aria-selected="false" aria-controls="d3" type="button">Lead workflow</button></div>
{panel(1, "t1", "An assistant that answers customers", "Ask about orders, shipping or returns. It replies in English or Arabic, on your site or WhatsApp.", "chat", False)}
{panel(2, "t2", "A store where video sells", "Tap the product in the video, add it to the cart and check out without leaving the page. Built on Komrz.", "video", True)}
{panel(3, "t3", "A workflow that qualifies leads", "Pick an enquiry and watch it checked, scored and routed to the right next step.", "flow", True)}
<p class="callout" style="margin-top:20px">Sample store and scripted answers, so you can feel how it works. Your version uses your products, prices and policies.</p>'''
