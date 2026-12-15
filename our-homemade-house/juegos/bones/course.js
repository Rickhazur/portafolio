const lessons=[
 [
  "The skateboard mystery",
  "Michi wants to build a skateboarder. A statue can stand, but can it crouch, balance and wave? Discover how living bones work together. Then put your model to the test.",
  "Which part of a bone makes blood cells?",
  "Red marrow",
  "The hard outer shell",
  "Joint cartilage",
  "Red marrow contains cells that make red blood cells, white blood cells and platelets."
 ],
 [
  "Head",
  "Say hello. Your lower jaw moves, but your brain stays inside a rigid case. Eight bones form the braincase. Fourteen more build your face. Their shapes help you see, breathe and chew.",
  "Which bone moved when you said hello?",
  "Mandible",
  "Frontal bone",
  "Nasal bone",
  "The mandible is your lower jaw. It pivots near your ears when you speak or chew."
 ],
 [
  "Ears & throat",
  "Hum a tune. Three tiny bones in each middle ear pass vibrations toward the inner ear. Below your jaw, a floating bone called the hyoid anchors muscles that help you swallow.",
  "What would be harder if the tiny ear bones could not move?",
  "Hearing a quiet tune",
  "Standing tall",
  "Bending a knee",
  "The three ear bones transfer sound vibrations from the eardrum to the inner ear."
 ],
 [
  "Backbone",
  "Your spinal cord carries messages between your brain and body. A tunnel of bones protects it. Small movements between vertebrae add up, so you can lean forward on a skateboard.",
  "Why is a stack of bones useful compared with a single stiff rod?",
  "It protects and bends",
  "It makes sound louder",
  "It keeps your back rigid",
  "Small movements at many joints let the spine bend while the bones surround the spinal cord."
 ],
 [
  "Chest",
  "Watch your chest rise when you breathe. Twelve pairs of ribs curve around your heart and lungs. Flexible cartilage connects many ribs to your breastbone. The cage can move as you breathe.",
  "Why would a solid box be a poor rib cage?",
  "It would limit chest expansion",
  "It would let too much light in",
  "It would let your elbow bend",
  "Ribs protect organs and can move as the lungs fill with air."
 ],
 [
  "Shoulders",
  "Imagine reaching up to catch a ball. A shoulder blade glides across your back. A collarbone acts like a brace, holding your shoulder out from your chest so your arm has room to move.",
  "What holds your shoulder away from your chest?",
  "Clavicle",
  "Patella",
  "Mandible",
  "Your clavicle connects the breastbone to the shoulder blade."
 ],
 [
  "Arms",
  "Turn your palm up, then down. Two forearm bones make that possible. The radius, on the thumb side, moves around the ulna. At your elbow they meet the humerus, your upper arm bone.",
  "Which pair lets you turn your palm?",
  "Radius and ulna",
  "Tibia and fibula",
  "Clavicle and sternum",
  "The radius crosses over the ulna as you turn your palm down."
 ],
 [
  "Hands",
  "Pretend to hold a pencil. Each hand has eight wrist bones, five palm bones and fourteen finger bones. Your thumb has only two finger bones. It can face the other fingers to help you grip.",
  "How many finger bones are in one hand, including the thumb?",
  "14",
  "15",
  "10",
  "Four fingers have three each. Add two in your thumb. Twelve plus two makes fourteen."
 ],
 [
  "Hips",
  "When you stand, your spine passes weight to a sturdy ring called the pelvis. Your two hip bones connect to the sacrum. Each hip has a deep socket for the round top of a thigh bone.",
  "What shape lets your thigh move in several directions?",
  "A ball in a socket",
  "A flat sheet",
  "A fixed seam",
  "A round head rotates inside a cup. This is a ball and socket joint."
 ],
 [
  "Legs",
  "Picture a skater crouching. The thigh bone meets the shin bone at the knee. Your kneecap helps your thigh muscles straighten your leg. A thinner bone beside the shin helps steady your ankle.",
  "Which bone carries most weight below your knee?",
  "Tibia",
  "Fibula",
  "Patella",
  "The tibia is the thick shin bone. The thinner fibula helps stabilize the ankle."
 ],
 [
  "Feet",
  "Imagine taking a step in slow motion. Your heel lands, the arches spread the load, and your toes push off. Each foot has twenty six bones. Together they make a flexible base.",
  "Which part touches down first in a heel-first step?",
  "Calcaneus",
  "Carpals",
  "Sternum",
  "The calcaneus is the heel bone. The Achilles tendon pulls on it to lift your heel."
 ],
 [
  "Motion lab",
  "A muscle can pull. It cannot push. Drag the control to shorten the muscle. Watch the bones and the elbow. What changes?",
  "What lifts the hand?",
  "The muscle pulls the forearm",
  "The upper arm bone shrinks",
  "The elbow grows longer",
  "A tendon connects muscle to bone. A different muscle helps straighten the arm."
 ],
 [
  "Final challenge",
  "Michi needs a helmet. Use the shape of the skull to explain why a helmet adds protection. Choose the strongest piece of evidence.",
  "Which observation supports your claim?",
  "Hard bone surrounds the brain",
  "The skull is above the ribs",
  "The jaw moves when we speak",
  "The curved skull shields the brain. A helmet adds a layer that absorbs some of the energy of a fall."
 ]
]
const regions=`Frontal|Forms your forehead and the roof of each eye socket.
Parietal*|Covers the top and sides of the brain.
Temporal*|Protects hearing structures beside the brain.
Occipital|Guards the back of the brain and has an opening for the spinal cord.
Sphenoid|Braces the skull base and helps form the eye sockets.
Ethmoid|Separates the nasal cavity from the brain and lets smell nerves pass.
Mandible|Moves the lower teeth to chew and speak.
Maxilla*|Holds upper teeth and forms much of the hard roof of the mouth.
Nasal*|Forms the bridge of the nose.
Zygomatic*|Shapes the cheek and protects the outer eye socket.
Lacrimal*|Helps guide tears toward the nose.
Palatine*|Forms the back of the hard roof of the mouth.
Inferior nasal concha*|Curves inside the nose to help warm and moisten air.
Vomer|Forms part of the wall between your nostrils.

Malleus*|The hammer receives vibrations from the eardrum.
Incus*|The anvil passes vibrations from hammer to stirrup.
Stapes*|The stirrup sends vibrations into the inner ear. It is your smallest bone.
Hyoid|Hangs from muscles and ligaments and supports tongue movement.

Cervical vertebra#7|Supports the head and protects the spinal cord in the neck.
Thoracic vertebra#12|Anchors ribs and supports the upper back.
Lumbar vertebra#5|Carries weight in the lower back.
Sacrum|Links the spine to both hip bones. Five vertebrae usually fuse here.
Coccyx|The tailbone anchors muscles at the base of the pelvis.

Sternum|The breastbone protects the heart and anchors rib cartilage.
Rib*#12|Curves around the chest to protect organs and moves with breathing.

Clavicle*|Braces the shoulder away from the chest.
Scapula*|The shoulder blade provides a socket for the upper arm and anchors muscles.

Humerus*|Acts as a lever between shoulder and elbow.
Radius*|On the thumb side, turns with the hand and transfers force from the wrist.
Ulna*|Forms the point of the elbow and steadies its hinge.

Scaphoid*|Links the two rows of wrist bones on the thumb side.
Lunate*|Helps the wrist bend against the radius.
Triquetrum*|Steadies the little-finger side of the wrist.
Pisiform*|Helps a tendon pull to bend the wrist.
Trapezium*|Gives your thumb a saddle joint for pinching.
Trapezoid*|Steadies the base of the index finger.
Capitate*|Forms a central pivot in the wrist.
Hamate*|Supports the ring and little fingers and anchors ligaments.
Metacarpal*#5|Forms a palm beam that supports a finger during gripping.
Hand phalanges|Bend and straighten to grasp and release objects.

Hip bone*|Its upper ilium transfers weight, its lower ischium supports sitting, and its pubis joins the front of the pelvis.

Femur*|The longest bone carries weight from hip to knee.
Patella*|The kneecap protects the front of the knee and improves the pull of thigh muscles.
Tibia*|The shinbone carries most weight from knee to ankle.
Fibula*|The thin outer bone anchors muscles and steadies the ankle.

Talus*|Receives weight from the shin at the ankle.
Calcaneus*|Forms the heel and acts as a lever for calf muscles.
Navicular*|Supports the inner arch in front of the talus.
Cuboid*|Supports the outer foot and guides a tendon.
Medial cuneiform*|Supports the arch behind the big toe.
Intermediate cuneiform*|Steadies the base of the second metatarsal.
Lateral cuneiform*|Supports the third metatarsal and crosswise arch.
Metatarsal*#5|Spreads weight along the front of the foot during a step.
Foot phalanges|Help the toes balance and push off.`.split('\n\n').map((block,r)=>block.split('\n').flatMap(row=>{
 const [tag,job]=row.split('|'), [name,count]=tag.replace('*','').split('#')
 const items=[]
 function pair(n,desc){
  for(const side of tag.includes('*')||tag.includes('phalanges')?['Left ','Right ']:['']) items.push([side+n,desc])
 }
 if(name.includes('phalanges')){
  const hand=r===6
  const digits=hand?['thumb','index finger','middle finger','ring finger','little finger']:['big toe','second toe','third toe','fourth toe','little toe']
  digits.forEach((digit,i)=>['proximal','middle','distal'].forEach((part,j)=>{
   if(!i&&j===1)return
   pair(digit+' · '+part+' phalanx',['Base bone next to the '+(hand?'palm.':'ball of the foot.'),'Middle link for bending.','Tip bone that supports the nail.'][j]+' '+job)
  }))
 }else if(count){
  for(let n=1;n<=Number(count);n++){
   let extra=''
   if(name==='Rib')extra=n<=7?' Its cartilage reaches the sternum directly.':n<=10?' Its cartilage connects indirectly.':' Its front end floats free.'
   if(name==='Cervical vertebra')extra=n===1?' The atlas lets you nod.':n===2?' The axis lets you turn your head.':''
   pair(name+' '+n,job+extra)
  }
 }else pair(name,job)
 return items
}))
const atlas=regions.flat()

