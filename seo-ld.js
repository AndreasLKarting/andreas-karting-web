/* Structured data built from the live Sheet data: SportsEvent per race weekend + VideoObject per video.
   Pages call SEO.events(rows) after the calendar loads and SEO.videos(list) after the videos load. */
(function(){
  var NAME="Andreas Lazaridis",SITE="https://www.alracing.nl";
  function put(id,arr){
    try{
      var el=document.getElementById(id);
      if(!arr.length){if(el)el.remove();return}
      if(!el){el=document.createElement("script");el.type="application/ld+json";el.id=id;document.head.appendChild(el)}
      el.textContent=JSON.stringify({"@context":"https://schema.org","@graph":arr});
    }catch(e){}
  }
  var ISO=/^\d{4}-\d{2}-\d{2}$/;
  var IMG=SITE+"/images/og-image.jpg";
  var SERIES=[[/fk/i,"https://www.fknederland.nl/"],[/drs|dutch racing/i,"https://www.dutchracingseries.nl/"],[/sws|sodi/i,"https://www.sodiwseries.com/"],[/dokc/i,"https://www.ecrentalkarting.eu/dokc/"],[/nk huur/i,"https://www.knaf.nl/"]];
  function seriesUrl(n){for(var i=0;i<SERIES.length;i++)if(SERIES[i][0].test(n))return SERIES[i][1];return SITE+"/"}
  window.SEO={
    events:function(rows,pageUrl){
      var by={},order=[];
      (rows||[]).forEach(function(r){
        if(!r||!ISO.test(r.date||"")||!r.race)return;
        var k=[r.date,r.race,r.venue].join("|");
        if(!by[k]){by[k]={r:r,res:[]};order.push(k)}
        by[k].res.push({cat:r.category||"",res:r.result||""});
      });
      var now=new Date().toISOString().slice(0,10);
      put("ld-events",order.map(function(k){
        var g=by[k],r=g.r,past=r.date<now;
        var e={"@type":"SportsEvent","name":r.race+(r.venue?" – "+r.venue:""),"sport":"Karting","startDate":r.date,"endDate":r.date,
          "eventStatus":"https://schema.org/EventScheduled","eventAttendanceMode":"https://schema.org/OfflineEventAttendanceMode",
          "location":{"@type":"Place","name":r.venue||r.race,"address":{"@type":"PostalAddress","addressCountry":r.country||undefined}},
          "competitor":{"@type":"Person","name":NAME,"url":SITE+"/"},
          "performer":{"@type":"Person","name":NAME,"url":SITE+"/"},
          "image":[IMG],
          "organizer":{"@type":"Organization","name":r.race,"url":seriesUrl(r.race)}};
        if(pageUrl)e.url=pageUrl;
        var res=g.res.filter(function(x){return x.res&&past}).map(function(x){return (x.cat?x.cat+": ":"")+"P"+String(x.res).replace(/^P/i,"")});
        if(res.length)e.description=NAME+" – "+res.join(", ");
        return e;
      }));
    },
    videos:function(list){
      var out=[];
      (list||[]).forEach(function(v){
        if(!v||!/^[\w-]{6,20}$/.test(v.id||""))return;
        var d=[v.track,[v.loc,v.country].filter(Boolean).join(", ")].filter(Boolean).join(" – ");
        var o={"@type":"VideoObject","name":v.title+" | "+NAME,"description":(v.title+(d?" ("+d+")":"")+" – karting onboard video of "+NAME+".").replace(/\s+/g," "),
          "thumbnailUrl":"https://i.ytimg.com/vi/"+v.id+"/hqdefault.jpg",
          "embedUrl":"https://www.youtube.com/embed/"+v.id,"contentUrl":"https://www.youtube.com/watch?v="+v.id,
          "publisher":{"@type":"Person","name":NAME,"url":SITE+"/"}};
        var m=String(v.date||"").trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if(m){var mo=+m[2],dd=+m[3];if(mo>=1&&mo<=12&&dd>=1&&dd<=31)o.uploadDate=m[1]+"-"+("0"+mo).slice(-2)+"-"+("0"+dd).slice(-2)+"T12:00:00+00:00"}
        out.push(o);
      });
      put("ld-videos",out);
    }
  };
})();
