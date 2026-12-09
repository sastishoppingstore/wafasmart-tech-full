#!/bin/bash
# Generate 10 Pinterest pin images (1000x1500, 2:3 ratio)
cd /home/ubuntu/wafa-smart-tech
mkdir -p dist/images/seo
OUT="dist/images/seo"

declare -a PROMPTS=(
  "Modern real estate technology illustration for Pinterest pin: sleek property portal dashboard on a large screen, 3D city skyline of Dubai and Karachi in background, property cards with house icons, analytics charts, professional deep blue and white corporate color scheme, clean flat-design style, no text, vertical composition"
  "Travel industry technology illustration for Pinterest pin: laptop screen showing flight tickets, hotel map pins, globe with connecting route lines, passport and boarding pass floating, palm trees and desert dunes background hinting Middle East, warm sunset orange and teal color palette, clean modern flat design, no text, vertical composition"
  "Retail technology illustration for Pinterest pin: modern retail store checkout with tablet POS terminal, floating inventory boxes with barcode scanner icons, stock shelves, shopping bags, smart warehouse conveyor, professional navy blue and emerald green palette, clean flat design, no text, vertical composition"
  "E-commerce comparison illustration for Pinterest pin: split screen, left side polished full online store website with product grid and checkout flow, right side messy social media shop chat bubbles with cart icons, large upward growth arrow on left, smartphone and laptop devices, modern purple and orange palette, clean flat design, no text, vertical composition"
  "AI chatbot illustration for Pinterest pin: smartphone with green chat interface and robot assistant icon answering multiple customer messages, glowing neural network brain behind phone, chat bubbles in different languages, business office background, modern green and dark teal palette, clean flat design, no readable text, vertical composition"
  "Local SEO illustration for Pinterest pin: glowing location pin marker on a city map, rising bar chart behind it, magnifying glass over business storefront, five-star review badges floating, modern city skyline, professional blue and gold palette, clean flat design, no text, vertical composition"
  "Cloud infrastructure illustration for Pinterest pin: floating server racks in stylized clouds, data flow lines connecting to a globe, load balancer and shield security icons, multi-region network diagram, deep blue and cyan futuristic tech palette, clean flat design, no text, vertical composition"
  "Marketplace platform illustration for Pinterest pin: marketplace storefront with multiple vendor stalls, floating product cards from different sellers, coins and commission percent icons, delivery trucks, vibrant e-commerce scene, modern red orange and navy palette, clean flat design, no text, vertical composition"
  "Digital transformation illustration for Pinterest pin: journey from old legacy mainframe computer on left to sleek modern cloud dashboard on right, arrow path connecting both, gear and data stream icons, business team silhouettes, professional indigo and teal palette, clean flat design, no text, vertical composition"
  "AI agents business illustration for Pinterest pin: robotic assistant avatars working in office, one agent processing documents, one handling customer support headset, one analyzing charts, futuristic holographic interface, enterprise office background, modern violet and electric blue palette, clean flat design, no readable text, vertical composition"
)

gen() {
  local idx=$1
  local prompt="${PROMPTS[$idx]}"
  local url="https://image.pollinations.ai/prompt/$(python3 -c "import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1]))" "$prompt")"
  url="${url}?width=1000&height=1500&nologo=true&seed=$((RANDOM % 90000 + 1000))"
  for attempt in 1 2 3; do
    curl -s -o "$OUT/pin-$((idx+1)).jpg" -w "%{http_code}" --max-time 120 "$url" > /dev/null
    local code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "file://$OUT/pin-$((idx+1)).jpg" 2>/dev/null)
    if [ -f "$OUT/pin-$((idx+1)).jpg" ] && [ $(stat -c%s "$OUT/pin-$((idx+1)).jpg") -gt 20000 ]; then
      echo "pin-$((idx+1)): OK ($(stat -c%s $OUT/pin-$((idx+1)).jpg) bytes)"
      return 0
    fi
    sleep 5
  done
  echo "pin-$((idx+1)): FAILED"
  return 1
}

export -f gen
export -p PROMPTS OUT 2>/dev/null
# Run 3 at a time
for i in 0 1 2; do
  gen $i &
done
wait
for i in 3 4 5; do
  gen $i &
done
wait
for i in 6 7 8; do
  gen $i &
done
wait
gen 9
echo "ALL DONE"
ls -la $OUT/