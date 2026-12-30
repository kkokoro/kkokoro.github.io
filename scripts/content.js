// Update your copy and social links here — no need to edit the layout.
export const sections = {
  studio:{kicker:"THE WORKSHOP",title:"Things I make.",description:"Creative technology, experiments, digital projects and ideas brought to life.",links:[
    {label:"Creative technology & web experiments",href:"#",note:"COMING SOON"},
    {label:"AI / research projects",href:"#",note:"COMING SOON"},
    {label:"Selected work",href:"#",note:"IN PROGRESS"}]},
  journal:{kicker:"NOTES FROM HERE & THERE",title:"Side thoughts.",description:"Little observations, longer thoughts, new beginnings and ordinary things worth remembering.",links:[
    {label:"Life lately in Japan",href:"#",note:"JOURNAL"},
    {label:"Things I'm learning",href:"#",note:"NOTES"},
    {label:"Personal essays",href:"#",note:"COMING SOON"}]},
  around:{kicker:"LOCAL FINDS",title:"Around here.",description:"Cafés, bookshops, neighbourhood walks, tiny discoveries and places worth remembering.",links:[
    {label:"Tokyo & Yokohama places",href:"#",note:"GUIDE"},
    {label:"Coffee & little shops",href:"#",note:"FINDS"},
    {label:"Weekend wandering",href:"#",note:"DIARY"}]},
  frequency:{kicker:"SOMEWHERE ON THE INTERNET",title:"The frequency.",description:"Video diaries, social posts, conversations and whatever else finds its way online.",links:[
    {label:"YouTube",href:"https://www.youtube.com/",note:"ADD YOUR CHANNEL ↗"},
    {label:"Instagram",href:"https://www.instagram.com/",note:"ADD YOUR PROFILE ↗"},
    {label:"TikTok",href:"https://www.tiktok.com/",note:"ADD YOUR PROFILE ↗"}]},
  about:{kicker:"A LITTLE INTRODUCTION",title:"Hello, I'm Mari.",description:"A curious creative technologist finding my way through Japan — interested in the space between technology, design, culture and storytelling.",links:[
    {label:"A little more about me",href:"#",note:"ABOUT"},
    {label:"Get in touch",href:"mailto:hello@example.com",note:"SAY HELLO ↗"}]}
};
export const getSection = key => sections[key] || null;
