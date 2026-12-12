# Mini 绘制记录

图集用 ChatGPT 的内置图像生成工具分批绘制。日常款以项目中的正面、侧面原图为起点，在初稿上调整到选定的小巧侧身比例。旅行款结合项目里的服装设定，睡裙参考了三张动画截图。魔杖造型参照项目内的原画。只取人物造型，画面没有使用动画场景和字幕。

每套的 poses、walk、reactions 各有九格。先定下日常款的动作，再对照同一套动作换装。构建脚本直接读取本目录中最终选用的透明 PNG，重建时无需再次生成图片。相同提示词重新生成的结果可能不同。

以下保存实际使用的英文提示词，便于以后补画。

## 日常款的比例初稿

```text
Use case: stylized-concept. Adapt the two user supplied reference sprites (front and side view of Roxy Migurdia) into ONE finished professional Japanese hand-drawn mini anime CHARACTER SPRITE ATLAS for a Windows desktop pet. Output portrait page with EXACTLY NINE separate full-body sprites in a very precise equally spaced 3 column × 3 row grid, with no grid lines anywhere, fully transparent background with real alpha. Each of the nine figures has the same size occupying about 85 percent of its cell height, equal clear space above and below, their feet on the same baseline within each row. Entire hat, braids, boots visible in every pose. No contact or overlap. No floor, no glow, no shadow, no text, no borders, no white sticker stroke.
ART DIRECTION: Authentic modern Japanese hand drawn anime mascot sprite with the quiet softness of hand-inked animation cels, lightly tapered thin midnight outlines, subtly uneven natural curves, flat clear color fills with one minimal hard shade only. No vector or symmetrical geometric shapes. No gradients. Not glossy. Lovely poised small anime mage, compact proportions just under THREE heads tall plus hat, softly rounded cheeks with a tiny blush tick, gentle calm slightly sleepy expression, subtly observant mid-size clear sapphire blue eyes with dark lashes and one glint, small mouth. Mature composed personality, not a baby. Muted denim periwinkle blue hair, asymmetric wispy long bangs sweeping over the nose, two clear long blue plaits trailing behind her, tied with narrow black bows. Loose ivory mage coat with simple black-edged short cape sleeves, dark cuffs, short charcoal pleated skirt and blue piping, little cream boots with brown soles. Iconic oversized soft floppy crooked charcoal witch hat with a folded tip trailing behind her to the LEFT, white band with ochre stripe and wide brim at a jaunty angle. Preserve costume, simplify accessory details. All faces and costumes identical. All facing THREE QUARTERS towards viewer's RIGHT, no front views.
Top row: 1. Signature normal idle, relaxed standing with hands loosely behind back, body turned towards right, watching the viewer with a little knowing smile, knees close, one foot angled forward. 2. Exact same but eyes gently closed for blink. 3. Same pose tilting her head inquisitively to one side looking up.
Middle row: 4. Small cheerful wave with near hand raised beside her face and a smile. 5. Casually touching her hat brim with one hand looking down, shyly smiling, closes eyes. 6. Full yawn and stretch with closed eyes, arms stretched out to the sides.
Bottom row: 7. Sitting on an invisible edge, both short legs dangling, hands resting beside her, looking content. 8. Same sitting pose, eyes closed, dozing, slightly drooping hat. 9. Standing with her slender pale magic staff held upright to her right, crooked white hook top holding a small blue crystal.
No books. Exact 3x3 atlas. Consistent size and shape. Production sprite sheet ready to use.
```

## 日常款定稿 · poses.png

```text
Re-draw this entire 3 by 3 pose sheet with the SAME nine poses and the same character, in a much more compact Japanese SD desktop mascot style. The current reference is MUCH TOO TALL. Make them all SHORT! Super deformed anime proportions of a petite adult anime mascot: the head WITH hat must take up ONE HALF the total height of each sprite. A BIG head, a little A-line coat, very short little legs and tiny boots. Pensive blue eyes, tiny blush marks, cheeky reserved expression. Shape of floppy witch hat is very important, keep it. Simple loose airy hand-inked Japanese sketches with flat colors. Simpler outfit with minimal details, dark grey, soft muted slightly grey denim blue hair and cream off-white. No highlights on the clothes, no dramatic lighting. Arms behind back when standing. Keep every pose in order. Keep the character's identity, facial features, and the three-quarter views looking to our left. Real transparent alpha, no background, no ground, no drop shadow. Square canvas so each figure has enough space for the big hat. All nine consistent, equally-sized and separated, EXACT even 3 x 3 grid.
```

## 日常行走 · walk.png

```text
Use case: identity-preserve animation asset. This is the approved original 3 x 3 character atlas for my desktop pet. Make the next production sheet for the WALK CYCLE only. Keep exactly the same artist's drawing, same petite chibi body, ink weight, flat muted periwinkle hair braid, little cream coat and boots, dark grey hat shape and face. The first sprite in the top left of the reference is the master. KEEP THIS EXACT HEAD, HAT, FACE AND SIZE IN EVERY CELL.
Output a square transparent PNG sprite atlas of NINE isolated drawings, perfectly separated in a 3 column × 3 row evenly spaced grid. Every drawing shows the same chibi from the same three-quarter view looking to the LEFT of the page as that top left reference. Keep head nearly pixel-identical with eyes open and gentle quiet smile. All fully visible, no clipping, no overlap, no other objects, no text, no floor, no shadows. Empty hands.
Show a sequence of different FOOT POSITIONS of a soft purposeful little walk towards the left. The legs are short but noticeably stepping, with only subtle arm swing for balance. Braid trails a little to the right. Vary the legs and tiny boots primarily, camera doesn't move. First row: 1 taking the first step left, 2 wide stride, left boot ahead out in front to the left and back foot reaching behind, 3 weight on front leg, back heel comes up. Second row: 4 knee bent with foot lifted passing the planted foot, 5 opposite knee raised in front, 6 second wide stride with opposite foot in front and near arm angled backwards. Third row: 7 other heel lifts while taking the next step, 8 other leg bent mid-step, 9 front foot reaching forward to the left for next contact. Design the legs underneath the coat to show an actual walk with contrasting gait poses including passing pose and two clear strides. Exact same hat and outfit, face and proportions as the top left sprite in reference. Never drawn tall. NO sitting. NO MAGIC STAFF.
```

## 日常互动 · reactions.png

```text
Create the next 9 reaction frames to extend this approved original 3 by 3 character sprite sheet. Use this EXACT drawing of this tiny chibi mage Roxy, keep the same style, gentle expression, pen lines, colors, asymmetrical bangs, single braid with black bow visible behind her, dark grey hat, cream outfit and little ivory boots. All in the same left-facing three quarter view, same proportions, face and size, same angle. Real alpha TRANSPARENT PNG, square with a strict grid of 3 columns x 3 rows of equal cells. All drawings separated and entirely visible. NO floor, no shadow, no texts, no borders, no artifacts. This time show these NINE poses:
Top left: transition to wave, eyes open, near hand raised halfway to her chest, smile. Top middle: wave again similar to the original fourth image but hand tilted inwards towards her face, eyes closed laughing. Top right: feeling shy, an adorable blush with gentle closed happy eyes and both little hands brought together under her chin.
Middle left: standing lifting her hand to reach towards the brim of her hat, eyes open. Middle center: standing while stroking the tip of her own blue braid, holding braid IN FRONT of her with one hand and looking down at it. Middle right: lifted as if plucked by an invisible hand from above, both arms hang to sides, both little feet dangling apart off the floor and a funny surprised face with round open tiny mouth. No actual hand above her.
Bottom left: Sitting on an invisible ledge, legs dangling, one hand waving hello, smile. Bottom middle: standing with same staff as lower right of reference, but holding the staff up to her left, pointing up to cast a spell, eyes open. Bottom right: standing with same staff pointed diagonally forward to the left, eyes closed chanting, soft blue light on the head of the staff.
Keep the costume design and visual appearance identical, no extra objects, no effects beyond the blue crystal. All sprites are extremely small and stubby just like in reference.
```

## 旅行斗篷 · cape-poses.png

```text
Precise outfit edit ONLY to image 1 (my approved chibi 3x3 sprite atlas of Roxy). Preserve the nine individual drawings of image 1 and all their proportions, faces, hats, hair color, stroke weight and poses exactly. Keep hands as they are and leave the staff in the last pose. Edit one thing only: add her iconic travel cloak to the outfit on every one of the 9 sprites. Image 2 is the costume reference ONLY, use the small camel colored cloak design at its TOP LEFT. Add the warm camel tan (honey brown) ankle-length open-front cloak with cream piping and a short matching shoulder capelet with cream border above it, raised tan collar on the sides, little horizontal clasp across the chest. The regular ivory uniform is still visible under it. Keep her long blue plait with dark ribbon visible OUTSIDE of and over the cloak. The hat remains unchanged in charcoal. Use exactly the flat simple drawing style found in image 1. Keep all nine poses and their original placement and scale, all with the cloak added. No redesign or lighting changes. Output square transparent real alpha PNG 3 x 3 grid, no lines, no scene, no writing, no cast shadow. Keep clear separation between the 9 sprites.
```

## 斗篷行走 · cape-walk.png

```text
Precise costume replacement. IMAGE ONE is the target (9 frames of walking), IMAGE TWO is only a cloak costume reference. Return image ONE with the exact same nine WALK poses, exactly same boot positions and face, add the exact camel cloak outfit and little capelet in image TWO to each drawing. The long warm honey-tan coat cloak should flow just a little back behind her to the right as she walks, leaving her stepping boots and arms clearly visible. Ivory edging, raised collar, horizontal clasp with two studs, matching camel shoulder capelet, just like reference two. Same tiny size and palette. Each and every one of the nine figures MUST be wearing the long tan cloak, all are walking to the left as in image ONE. Preserve the exact size of every sprite, hat tilt, the intentional differences in gait between frames, the pen lines, coloring, placement, and proportions in image one. Do not add any props. PNG with real transparent alpha, separated 3 x 3 grid with no visible grid lines, no text, no shadow.
```

## 斗篷互动 · cape-reactions.png

```text
Precise costume replacement. IMAGE ONE is the target (9 reaction drawings), IMAGE TWO is ONLY a cloak costume reference. Return image ONE, original 9 different poses in the same order INCLUDING the top right hands to cheeks, center stroking braid, middle right dangling surprised, bottom left seated wave, bottom center raising a staff, bottom right pointing a staff. Keep every pose, face, hands and props from IMAGE ONE intact. Just add the exact warm camel cloak outfit in image two to each drawing. Long open-front honey tan cloak with cream strip edging reaching to each character's ankles, raised collar with little horizontal clasp with two studs, matching camel shoulder capelet, original white clothes visible beneath. Keep the blue braid and arm visible over the cloak. Each and every one of the nine figures must be wearing the long tan cloak! No lighting or art style changes. Identical proportions, line weight and positions. Transparent PNG with real alpha, separated 3 x 3 grid with no visible grid lines, no text, no extra effects, no shadow.
```

## 睡裙 · night-poses.png

```text
Costume edit for a cute, wholesome desktop pet. IMAGE ONE is the target: my 3-by-3 chibi sprite atlas. Keep this tiny chibi Roxy, the same pen lines, same soft flat colors, size, three quarter left-facing view, expressions, little face, large blue eyes and poses in the same order. Images 2, 3 and 4 ONLY reference the female character's hairstyle and sleep dress, ignore other people and all surroundings. Change clothing of all nine drawings in image 1 to this costume: NO HAT, no cloak, robe, boots or uniform. Keep blue periwinkle hair, soft rounded top with a single curved hair antenna (ahoge) rising like a little sickle, side locks, thick blue plaits trailing behind with small near-black ribbon bows. Simple warm off-white / very pale peach cotton nightdress, opaque loose A-line nightgown, knee length, with two fine shoulder straps at the shoulders and a distinct single wide pleated ruffle flounce along the high neckline that continues over the upper arms, like the white dress in the supplied anime screenshots. Small plain feet. Modest and cozy, fully clothed. White dress, no added decorations. Neutral daylight colors. Don't copy the dim lighting.
First row: 1 calm little smile standing hands behind back. 2 exactly same with gently closed eyes for a blink. 3 tilting her head looking up. Second row: 4 standing wave with little smile, 5 instead of touching hat she rubs one eye sleepily with a tiny fist with eyes closed, 6 yawning and stretching arms. Last row: 7 sitting on an invisible edge hands beside her, legs dangling. 8 dozing off while sitting. 9 standing holding the same magic staff as image 1 last cell. Preserve the 9 exact poses and proportions. Transparent PNG real alpha. EXACTLY 9 separated drawings. Three equal rows, three equal columns with clear gaps. Square canvas. No ground, no glow, no furniture, no shadows, no lines between cells, no words, no text.
```

## 睡裙行走 · night-walk.png

```text
Precise costume swap for a wholesome desktop mascot sheet. Image 1 is the target nine WALK cycle frames. Image 2 is my approved nightdress version of the same character for reference only. Keep every different walking pose, hand and foot placement from Image ONE, but change all nine outfits and heads to match image TWO EXACTLY: NO HATS, no boots or coats, round periwinkle head with the simple curved little hair sprout, long braid with black ribbon trailing on the right. Warm white loose opaque knee length nightdress with two shoulder straps, one layer of wide ruffle across the high neck and upper arms. Tiny plain feet. All nine drawings facing left, walking with open eyes. Same little face, same proportions, same dark pen lines, simple colors as reference two. Keep the differences between the walk drawings, especially in the lifted feet, knee lifts and opposing long strides under the long dress. Do not copy poses from image two, do NOT include any staff or other objects. Keep the exact positions and consistent sizes of all nine tiny figures. Clear gaps between all nine sprites, entire figures with no cropping. Real transparent PNG, square, strict 3 columns by 3 rows. NO cast shadow or ground, no glow, no background, text or border.
```

## 睡裙互动 · night-reactions.png

```text
Precise costume replacement for a wholesome desktop mascot. Image ONE is the target nine reaction frames, image TWO is the approved alternate hairstyle and nightdress reference. Return all 9 poses of image ONE in exactly the same order but change the clothing and hair in ALL nine to match the hatless periwinkle blue haired chibi in image TWO exactly. Same thin dark outline and simple warm white loose knee length opaque cotton nightdress, two straps, a single pleated ruffle at the high neck extending onto the upper arms; curved hair sprout and blue braid tied in dark ribbon, little plain feet. NO HAT or boots or uniform. Keep the facial expressions and hands, and the two magic staffs at bottom right. First row: cheerful raised hand halfway, joyful big wave with eyes closed, shy hands to chin. Middle row: instead of touching hat she gently touches her temple looking forward, then holding the end of her plait in front of her, then dangling in midair looking surprised. Last row: same as image one, sitting and waving, then raising the staff then pointing it out to the left. Keep all the drawings in profile three quarters toward our left. Same simple flat shaded art style, same size, tiny body proportions, shape, expressions as the reference. Square transparent PNG with clear gaps between 9 individual sprites, exact 3 columns by 3 rows, no visible grid lines. No scenery, no text, no shadow or glow.
```

## 睡裙互动图的透明底修整

```text
Background removal only. Cut out all NINE sprites in this exact PNG 3x3 atlas cleanly. Preserve all nine poses EXACTLY, including hair, dress, both staffs and positions. Keep every opaque pixel of the characters. Remove only the background, every trace of grey and white haze behind and between the nine sprites, all shadows and variation outside the outlines. Completely transparent alpha=0 everywhere outside the silhouettes. Hard crisp clean natural cutouts, NO halo. Keep the square canvas and full resolution, no resizing, no new background, no content changes, no border, no padding.
```


## 3.1 边缘交互

这七张透明图集由内置图像生成工具以上方定稿为参考绘制。每套服装有九张侧面探头和九张下沿姿势。起跳图集的三行分别是常服、斗篷和睡衣。编译时按边缘位置安排手指与手肘的对齐点。左侧翻转侧面原画，使用独立的探头、竖指、偷笑节奏。右侧以伸手、眨眼和招手为主。

### 常服侧边探头 · edge-side.png

```text
Use the attached approved art from my desktop pet as the sole design reference. Draw ONE new production transparent sprite atlas, SQUARE with exactly NINE isolated poses, even 3 columns by 3 rows, real alpha. Same tiny Roxy, match exactly her face, muted periwinkle bangs and long braid with black bow, miniature cream coat and charcoal cuffs, charcoal wizard hat with cream / tan / cream bands and its softly bent tip, simple flat cel shading, bold warm dark outlines. No changes to illustration style or size.

This entire sheet is a new WALL PEEK gesture set. ALL NINE are head and arms peeking playfully out of the RIGHT edge of the screen toward the LEFT. The girl is behind an INVISIBLE vertical door frame at the RIGHT of each cell. The body extends off to the right and is cut off there, head sticks far out to the LEFT, tilted LEFT like she is leaning around a corner. Tiny fingers grip the right vertical boundary where her body is cleanly occluded, her braid dangles down on the visible left side. One gripping hand stays anchored. NO hips, skirt bottom, legs or feet visible. Do not draw any vertical line, wall, door frame, platform, border, background, shadow or sticker stroke. Clean vertical cut in the artwork itself at the cell's right, with TRANSPARENT GUTTERS ON ALL SIDES between sprites. Full hat tip and braid within each cell apart from the intended right occlusion. Equal head sizes throughout, quiet character acting. No letters, hearts, props, sparkles, speech bubbles or symbols.

Read like nine game frames:
Top row: 1. Very shy first peek with just ONE blue eye, half a tilted face and tiny fingers visible from behind the invisible right edge. 2. Classic relaxed full peek, head tilted left, both eyes visible, BOTH little hands gripping the edge on the right, a tiny smile. 3. Exactly frame 2 with both eyes softly CLOSED, a blink.
Middle: 4. Lean out a tiny bit more, pleasantly surprised, wide blue eyes and tiny o mouth, one hand coming up. 5. One little hand is held up to the LEFT of her face WAVING at the viewer, open eyes and a happy open mouth, other hand grips right edge. 6. Same wave, hand tips the other direction, joyful playful WINK.
Bottom: 7. Tilted head, curious, raise one index finger to lips in a cute "shh" gesture, other hand still holds right edge. 8. Same but a small giggle behind the fingers, closed smiling eyes. 9. Bashful, retreating halfway behind the corner, two hands hanging onto right edge, blushing cheeks, eyes looking off to left.
Ensure each pose is an unmistakable diagonal sideways lean from behind the right edge. All sprites same scale, each isolated with transparent margins. No standing chibis. High resolution, simple crisp line art at desktop sizes.
```

### 常服下沿 · edge-bottom.png

```text
Use my attached approved sprite atlas purely as a character and art style reference. Make a brand new set of 9 polished drawings for the BOTTOM EDGE of a desktop pet. ONE square, true transparent PNG 3-by-3 SPRITE SHEET. Exactly 9 individual drawings in an even grid of 3 columns and 3 rows with fully transparent gutters and margins, no titles or lines. This is the exact same tiny Roxy with the same simple charcoal anime outlines, flat colors, soft muted periwinkle bangs and visible braided hair, charcoal wizard hat with the cream/tan/cream band and floppy bent tip, cream coat and charcoal oversize cuffs. Same small blue eyes, same charming quiet smile, small mouth, drawn with the same artist's hand, very little shading. Width of hat identical in all 9 cells.

NEW POSE throughout: facing the viewer a little to our left, popping UP FROM BELOW the bottom rim of the screen like peeking over a tabletop. HEAD AND ARMS ONLY. The secret is the natural weight of her head resting on folded arms. Elbows or hands rest on an invisible HORIZONTAL ledge that cuts off the character at the BOTTOM of each cell. NO line, NO table, NO ledge visible. Hands are flesh-colored, the sleeves are cream with broad dark cuffs. Her wizard hat is fully within every cell. No full bodies, absolutely no waist, no legs. No background, no text, no props, no z signs, no effects.

Nine keyframes in this exact order, read across:
TOP: 1. A very shy peek: hat, bangs, pair of curious eyes just above the horizontal boundary, little fingertips gripping it like a cat looking over a table. 2. Popping her whole face up further, mouth a little 'o', both hands firmly planted at the bottom rim. 3. Her comfortable default pose, face upright looking at us with a gentle smile, chin propped up by two little open palms squishing cheeks, elbows on bottom rim.
MIDDLE: 4. Exactly the same chin-on-two-hands pose as 3, but eyes CLOSED in a soft blink. 5. One hand props chin and the other raises in a small wave to left side, happy open eyes. 6. Same wave slightly higher, bright closed-eye laugh.
BOTTOM: 7. Looks drowsy, lowered head tilted a little, half lidded sleepy eyes, now leaning on her FOLDED ARMS. 8. Sound asleep, closed eyes, cheek lies sideways gently on folded arms. 9. Suddenly lifts head a little from crossed arms, eyes open wide again, tiny surprised mouth.
All must look like intentional interactions with the horizontal bottom screen edge. Keep every pose separate, consistent, evenly spaced and suitable for cutting out. Simple hand drawn cel anime, continue the reference art directly.
```

### 斗篷侧边探头 · cape-edge-side.png

```text
Precise wardrobe swap for a production sprite sheet. Image 1 is THE TARGET ATLAS. Image 2 is a costume reference ONLY. Keep the exact 3x3 grid of SIDEWAYS peeking heads from image 1 at their identical positions, proportions, size, same left leaning tilts, hats and faces, eye expressions, blue dangling braid with black bow, identical fingers curling around an invisible vertical edge at the RIGHT of every little drawing. Return EXACTLY those nine poses in order on a transparent background. One single change: add the warm honey tan cloak collar and little cream piped camel shoulder cape of image 2 on top of their cream coats wherever the shoulders/neck can be seen. Keep the charcoal cuffs. Show cape details visible in each pose where that makes sense. Never show waist, legs, shoes or any standing figures. Left side hands unchanged, the wave, wink, finger on lips, giggle and first single-eye shy peek are all essential. Keep every pose cleanly cut off at that invisible vertical right-side edge in the same location, matching the clean graphic outline of image 1. No door, no wall, no background color, no lines, no props, no gradient, no heavier lighting, no text. Nine separate stickers WITHOUT sticker borders, even spacing and completely transparent gaps, same square PNG sprite atlas.
```

### 斗篷下沿 · cape-edge-bottom.png

```text
Costume edit only for my desktop pet. Image ONE is the EDIT TARGET: 9 horizontal ledge poses. Image TWO only specifies her little travel outfit. Return the identical 3x3 PNG sprite sheet of the SAME NINE HEAD AND ARM DRAWINGS of image one. Keep exact expressions, camera zoom, head size, hat tilts, eyes, face and precise action in each. Keep every mouth, palm, chin, hand, wave and sleeve in exactly the same place. Add the warm camel-brown travel capelet, golden rectangular clasp and piping over her upper arms/around the neck wherever the pose reveals them, taking the shape and colors from image 2. Keep broad charcoal cuffs and original skin. Retain the flat HORIZONTAL cutoff under the arms where she rests on the invisible bottom screen edge, without any line or shadow underneath. No torsos or legs below the arms, no full body, no writing, no symbols, no props, no drawn ledge or background. Keep the wide clear transparent gutters, true transparent background. No changes in line weight or palette. Keep the first pose as a peek with only eyes and fingertips above the invisible ledge; only show the cape where shoulders and sleeves are visible.
```

### 睡衣侧边探头 · night-edge-side.png

```text
A precise clothing edit for my wholesome desktop mascot. Image ONE is the target: keep its entire 3x3 sprite sheet of 9 sideways peek poses in exactly the same order. Image TWO is only the outfit and hairstyle reference for the same girl. Change all nine faces from image one to the same bare-headed hairstyle as image two with NO HAT, NO coat and NO gloves, round soft periwinkle hair, curved little hair loop poking out of the crown, bangs, and one dangling braid with a black bow. Replace the collar with the little ivory frill from the soft white nightdress in image two, plain bare arms. Preserve identical eyes, mouth, adorable facial expression in each cel, body lean, hand placement and small shape from image 1.
ALL are HEAD AND ARMS only, leaning out LEFT around an invisible vertical wall cropping each sprite on its RIGHT side, with tiny bare fingers around the RIGHT boundary, head tilted as reference and one braid hanging down. No legs or full bodies. Top row one-eye shy peek, happy head with both hands gripping right edge, then same but closed eyes. Middle row surprised lean, a little open-eyed wave, a wink with wave. Third row index finger to lips for "shh", same with happy smile eyes closed, bashful retreat. Do not draw a wall, white line or background. No wizard hats, shadows, text, border, props, glitter, symbols or additional details. Consistent small blue eyes and muted hair and soft warm flat outlines, as in the reference art. Uniform head size, all nine fully separate, evenly spaced, clear empty gutters on a truly TRANSPARENT background, square PNG 3x3 grid.
```

### 睡衣下沿 · night-edge-bottom.png

```text
Image ONE is a 3x3 sprite sheet for my wholesome desktop pet. This is the exact drawing to edit. Image TWO is a second outfit of my pet for reference. Output one corresponding 3x3 sprite sheet. Keep all NINE different poses behind the imaginary horizontal BOTTOM ledge from image 1, at identical coordinates, size of face and crop, eyes, mouth, hands, expressions and order. Only change the costume and hairstyle: no hat, no sleeves, no cuffs or gloves, no coat. Replace these in every drawing with the exact periwinkle round hair and ahoge (one loose curved hair loop at crown) and braid with black ribbon and little white frill at the neck from image 2. Keep hair smooth simple colors consistent across all nine frames, simple illustrated rounded bare forearms. Same gentle flat shading and strokes, same tiny quiet expression. HEAD AND ARMS only. Clear horizontal crop immediately under her arms at the bottom of each frame. No table, no surface or line drawn, no background. No bodies, no feet.
Top row: A shy peek over the bottom edge, with her eyes, upper head and fingertips showing. Then the face lifted, tiny round open mouth, hands gripping the invisible horizontal ledge. Then the face resting on two palms. Middle row: face resting on two palms eyes closed, one hand supporting cheek and other hand waving, same with joyful closed eyes and waving higher. Bottom row: half asleep chin leaning on folded arms, sound asleep face on folded arms, then surprised with eyes open above crossed arms. Maintain airy spacing and transparent gutters. Absolutely no hats, no props or letters, no sticker outline, no extra flourishes, 9 independent transparent sprites, same cropped tabletop poses as image ONE, transparent PNG square.
```

### 三套服装的蓄力、腾空和着地 · edge-hop.png

```text
Create a production-quality Japanese compact chibi desktop pet animation atlas of this exact same character in the three supplied costumes. Square transparent PNG. All nine drawings should share the same pen, scale, facial proportions, gentle muted colors, blue eyes and periwinkle bangs, same long braid and black bow trailing behind her to the right. Keep the quiet lowered upper eyelids in open-eye frames. Accurate tiny hands. All faces three-quarter toward our LEFT as in the references. NO props, not holding anything. Very simple flat anime coloring, dark brown clear outlines, no dramatic lighting.

Make ONE 3 by 3 sprite sheet. The columns show three DIFFERENT, clear dynamic stages of a tiny frog-like sideways hop into or out of the edge of a computer screen. The rows repeat exactly those three movements in different outfits. All are full-body. This is a hop, not walking.
COLUMN 1: Gather. Knees deeply bent in a low compact crouch on both feet, eyes closed, little fists tucked up just beside cheeks, leaning forward ready to spring, hat brim tilted over face.
COLUMN 2: Spring UP and toward the LEFT through the air like a tiny gleeful flying jump. Both arms raised out to sides, one knee tucked up, other foot trailing back, dynamic braid streaming to RIGHT, cheerful wide open eyes and small happy open mouth, tilted hat following the jump.
COLUMN 3: Land in a little kneeling crouch bowed forward, eyes closed in a smile, ONE small palm touching the ground by her front boot, back arm up for balance, head dipped.
TOP ROW uses only outfit from IMAGE ONE, charcoal mage hat, cream jacket without cloak, dark pleated skirt, cream short boots.
MIDDLE ROW uses outfit TWO the same hat and jacket plus warm camel cape and gold clasp, cloak floating behind her during jump.
BOTTOM ROW uses only outfit THREE, NO HAT, same blue rounded head with little curved ahoge, modest opaque ivory ruffled nightdress covering knees, bare feet. Same playful wholesome action. Dress falls naturally in all three poses.
Exact 3 columns 3 rows, each drawing clearly separated centered in a square cell, all of hats, shoes, hands, braids fully inside cells with wide transparent gutters. No division lines, background, cast shadows, symbols, text, motion marks, floor, scenery or sticker outline.
```

## 3.1 · 眉心交叉刘海

本次用内置图像生成工具做局部重绘。第一张输入是日常站姿的脸部近景，第二张是动画正脸画面中刘海的局部。只取新图的[交叉发束](detail/crossed-bangs.png)，保留原表情、姿势与每张图的透明度。前束在上，后束由下方穿出，两个发尖的方向相反。抬头、低头、压帽檐和探头时按眼睛倾角校准，向另一侧转身时随人物镜像。

16 张原图已经更新。后续直接运行 `node art/mini/build.cjs`，无需再次叠加发束。新增动作可以对照[三套服装的脸部近景](../../docs/mini-bangs.png)与[144 格表情总览](../../docs/mini-faces.webp)。总览里只露出半张脸的格子取自贴边探头时的裁切。

```text
Use case: precise-object-edit / animation replacement cel.
Image 1 is my desktop pet's current face and the EDIT TARGET, use it for exact background and line weight, eye placement, muted denim-periwinkle blue hair color and rendering. Image 2 is the hairstyle design authority for the crossed FORELOCK ONLY. Make a single image, identical to image 1 in every way except for the small central fringe of hair exactly between her eyes.
In image 1 her bangs are wrong: two parallel blue tips pointing down towards viewer's right. Replace just the middle blue lock hanging down from under the hat between her two eyes with the pair of INTERLOCKING CROSSING curved locks from reference 2. Pay close attention to image 2 at the bridge of her nose. The wider lock from the left sweeps downwards and to the RIGHT in front, curving to a sharp tip. The other, behind it, curves down from the RIGHT towards the LEFT, disappearing behind the first and reemerging below it as a very distinct second pointed blue tip toward the LEFT, slightly longer. Two crossing curved blue shapes, two clearly separated tips pointing away from each other, like two feathers overlapping with an asymmetrical crossing near the bottom. Draw the smooth tapering INK LINE where the front lock overlaps the back one. Both tips reach the middle of the eyes (the back one hangs a bit lower). Keep both irises and lashes visible; the tips are in the gap between the eyes. Two subtle tapered thin interior hair strand lines as in reference 2. No accessories, no bows or literal X shape or extra highlights. Very legible at tiny sizes. Keep the full width at the root and preserve the hat brim. Do not copy lighting, color, face, expression, pose or art style from image 2. Preserve the original close-up framing exactly edge-to-edge, face angle, the blue and charcoal palette of image 1, single flat soft color shapes, anime ink line weights. No additional views, no words or diagram. Transparent background at the edges as in image 1.
```
