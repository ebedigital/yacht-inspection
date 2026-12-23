/* CY Weekly blank source template for four missing yachts. 33 matching items omitted from Start Me Up JS; approved 34th "Flybridge Step Lights" is absent from its JS source. */
(function(){
 const templates=window.CY_FLEET_WEEKLY_TEMPLATES;
 const base=templates&&templates['Start Me Up'];
 if(!base||!Array.isArray(base.items)){console.error('Start Me Up reference missing');return;}
 const omit=new Set(["Helm|Water Pump", "Helm|Water Heater", "Helm|Autopilot", "Helm|Captain’s Seat Adjuster Switch", "Helm|Helm Night Light Switch", "Helm|Captains Door", "Helm|Air Conditioner", "Salon|Shades", "Salon|Air Conditioner Stbd", "Salon|Table Raise/Lower", "Galley|Air Conditioner Stbd", "Galley|Air Conditioner Port", "Galley|Microwave Oven", "Galley|Stovetop", "Staterooms & Heads|Cycle Valves Under Staircase", "Deck|Swim Platform", "Deck|Beach Club + Lights", "Deck|Aft Deck Sink", "Deck|Underwater Lights", "Deck|Fwd Port Hose", "Deck|Captains Door", "Engine Room|Cycle Valves", "Engine Room|Sea Strainers", "Crew Quarters|Washer/Dryer", "Crew Quarters|CM Alarm", "Crew Quarters|Life Jackets", "Flybridge|Lights", "Flybridge|Canopy", "Flybridge|Retractable Roof", "Flybridge|Autopilot", "Flybridge|Sink", "Flybridge|Refrigerator", "Flybridge|Ice Maker"]);
 const matches=base.items.filter(i=>omit.has(i.section+'|'+i.name));
 if(matches.length!==33){console.warn('Weekly removal match count differs:',matches.length);return;}
 const items=base.items.filter(i=>!omit.has(i.section+'|'+i.name)).map(i=>({...i}));
 for(const boat of ['Nauti Time','Beluga','Beirut','Navigator']){
   templates[boat]={source:'Start Me Up Weekly Inspection 03.06.26.pdf — approved cleaned reference',sourceDate:'2026-03-06',verifiedWeekly:false,provisional:false,pendingEquipmentReview:true,items:items.map(i=>({...i}))};
 }
})();
