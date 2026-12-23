-- The 18 starter stories, written for StoryTime.
-- Safe to run again: it updates the stories by title and keeps their ids.
-- Each row: title, category, age band, drawing, moral, summary, pages.
-- Reading time is worked out from the number of words (110 a minute, read aloud).

with seed (title, category_id, age_band, cover_art, moral, summary, pages) as (values

-- ---------------------------------------------------------------- Adventure
('The Brave Little Fox', 'adventure', '5-6', 'fox', 'Courage',
 'Fenn hears a tiny cry in the dark wood, and finds his courage one step at a time.',
 array[
  'Fenn was the smallest fox on Bramble Hill. He liked warm moss, blackberries and staying close to home. Most of all, he did not like the dark wood.',
  'One evening, a tiny cry floated out from between the trees. “Help! Help!” Fenn looked around. Nobody else had heard it.',
  '“I am too small to be brave,” he whispered. But the cry came again, even smaller than he was. So Fenn took one step. Then he took one more.',
  'The wood creaked. A shadow waved its long arms! Fenn shut his eyes, then opened one. It was only a branch, waving in the wind. “Good evening, branch,” he said.',
  'Under a thorn bush sat a baby hedgehog with her foot caught in a root. Fenn dug gently, scritch, scratch, until the root let go.',
  '“Were you not scared?” asked the hedgehog. “Yes,” said Fenn. “The whole way here.” “But you still came,” she said, and she held his paw.',
  'They walked home together under the first stars. The wood was just as dark as before. But Fenn felt a little bit bigger.']),

('The Map in the Teapot', 'adventure', '7-8', 'adventure', 'Teamwork',
 'Two cousins find a map in an old teapot, and learn that half a map is no use alone.',
 array[
  'When Grandma’s old teapot rattled, Isha looked inside. There was no tea. There was half a map, rolled up as small as a finger.',
  '“That is funny,” said her cousin Rohan. “I found the other half in the sugar bowl.” They looked at each other. Then they both ran for the garden, in different directions.',
  'Isha’s half showed a path, but not where it began. She walked around the pond three times and met the same surprised frog every time.',
  'Rohan’s half showed a big red cross, but no path at all. He dug a hole beside the shed and found one spoon, two worms and a very cross beetle.',
  'At last they met by the gate, muddy and tired. “My half does not work,” said Isha. “Neither does mine,” said Rohan. They put the two pieces side by side on the grass. The lines joined up like holding hands.',
  'Twenty steps from the pump. Left at the plum tree. Under the flat grey stone. Isha read the steps and Rohan counted them out loud.',
  'Beneath the stone was a tin box. Inside was a photograph of two muddy children holding two halves of a map. On the back, in curly writing, it said: “Your grandma and her brother. It took us all day, too.”',
  'Grandma was waiting with real tea in the teapot. “Did you find it?” she asked. “We did,” they said together. That night they hid the map again, one half each, for somebody new to find.']),

('The Bridge of Ropes', 'adventure', '9-10', 'adventure', 'Patience',
 'A storm breaks the only bridge to the village, and Tashi must mend it knot by knot.',
 array[
  'The village of Loom sat on one side of the gorge, and the rest of the world sat on the other. Between them hung a bridge made entirely of rope. Tashi’s family had looked after it for a hundred years.',
  'One night a storm tore across the mountains. In the morning, half of the bridge was gone, and Tashi’s mother was on the far side with the medicine cart. She waved to show she was safe. She could not come home.',
  '“I will throw a line across,” said Tashi, and she tied the fastest knot she knew. The rope flew, caught, and slipped straight into the river. She tried again, faster. It slipped again.',
  'Old Pema sat down beside her. “Your hands are running,” he said. “A knot is not a race. Which one did your mother teach you first?” Tashi thought back. The slow one. The boring one, with four turns and a tuck.',
  'She tied it once and tested it. She tied it twice and tested it again. The third time, she threw. The line sailed over the gorge, and her mother caught it and pulled. It held.',
  'All day they worked from both ends. Four turns and a tuck. Four turns and a tuck. Neighbours brought rope, then soup, then lanterns. Whenever Tashi wanted to hurry, she looked at the river far below and made the next knot as carefully as the first.',
  'The stars were out when the last gap closed. Tashi’s mother walked across with one hand on the rail, stopping to look at every knot. At the end she did not say “well done”. She said, “I trusted each one.”',
  'The bridge still hangs there today. If you cross it, you can feel the place where the old rope meets the new. It is the strongest part.']),

-- ------------------------------------------------------------------ Animals
('The Lion Who Whispered', 'animals', '5-6', 'lion', 'Kindness',
 'A loud lion learns that quiet words can carry the furthest.',
 array[
  'Leoro the lion had the loudest roar on the plain. He roared good morning. He roared good night. He even roared “PLEASE PASS THE WATER!”',
  'When Leoro roared, the birds flew up, the zebras ran off, and the meerkats popped into their holes. “Why does nobody stay to talk?” he wondered.',
  'One day he roared so much that his voice wore out. He opened his mouth, and only a whisper came out. “Oh dear,” whispered Leoro.',
  'A little meerkat peeped out of her hole. “Did you say something?” she asked, and she came closer to hear. So did a zebra. So did three small birds.',
  '“I said, it is a lovely day,” whispered Leoro. “It is!” said the meerkat. And she told him about her new tunnel. It was a very long story, and Leoro listened to all of it.',
  'The next week, his roar came back. He could feel it, big and rumbly, in his chest. All his new friends covered their ears and waited.',
  'Leoro smiled. He saved his roar for great big important things. And for everything else, he whispered. “Good morning,” he said softly, and the whole plain said it back.']),

('Bear Finds a Button', 'animals', '3-4', 'bear', 'Honesty',
 'Bear finds a shiny red button. Whose can it be?',
 array[
  'Bear found a button. It was round. It was red. It was very, very shiny.',
  '“I love this button,” said Bear. “But is it mine?” Bear looked at his tummy. Bear had no buttons at all.',
  '“Is it yours, Duck?” asked Bear. “No,” said Duck. “I have feathers. Quack!”',
  '“Is it yours, Snail?” asked Bear. “No,” said Snail. “I have a shell.” And off he went, slowly, slowly.',
  'Then Bear saw Mouse. Mouse had a little red coat. It had one button, two buttons, and one empty place. Mouse looked sad.',
  '“Is this yours, Mouse?” asked Bear. “My button!” said Mouse. She gave Bear a big, tiny hug. And Bear loved the hug even more than the button.']),

('Cat on the Roof', 'animals', '7-8', 'cat', 'Friendship',
 'Marble the cat prefers to be alone, until a pigeon with a sore wing lands on her roof.',
 array[
  'Marble was a roof cat. She had a sunny chimney, a view of the whole town, and nobody to share it with. That was exactly how she liked it.',
  'One windy Tuesday, a pigeon crashed into the gutter. “Sorry,” he puffed. “My wing is sore. May I stay until it is better?” Marble pointed to the far end of the roof. “There,” she said. “And no cooing.”',
  'The pigeon, whose name was Biscuit, tried very hard not to coo. He hummed instead. It was worse. Marble put her paws over her ears.',
  'On Wednesday it rained. Marble squeezed under the chimney ledge and saw Biscuit at the far end, getting wetter and wetter. She sighed a long cat sigh. “There is room here,” she said. “A small room.”',
  'While it rained, Biscuit told her about the places he had flown over: a lake shaped like a boot, and a train that went through a mountain. Marble had never been further than the bakery. She forgot to be annoyed.',
  'On Sunday the wing was better. “You will have your quiet roof again,” said Biscuit, and he flew away. Marble stretched out in the sun. It was quiet. It was terribly, horribly quiet.',
  'She tried humming to herself. It was not the same. Then something landed in the gutter with a crash. “Sorry,” puffed Biscuit. “I still have not learned to land.”',
  '“There is room here,” said Marble, moving over. “A big room.” And if you walk past the bakery on a windy day, you may hear a cat and a pigeon, humming.']),

-- -------------------------------------------------------------- Fairy tales
('The Dragon Who Sneezed Flowers', 'fairy', '5-6', 'fairy', 'Being yourself',
 'Every dragon in the kingdom breathes fire. Pip sneezes daisies.',
 array[
  'All the dragons in Emberdale could breathe fire. They lit the lamps. They warmed the baths. They toasted the bread. All except Pip.',
  'When Pip took a big breath, his nose tickled, and out came a sneeze. Ah, ah, ah-CHOO! And out of the sneeze came daisies.',
  '“Flowers!” laughed the other dragons. “What use are flowers?” Pip did not know. He tried eating peppers. Ah-CHOO! Sunflowers. He tried sitting on a stove. Ah-CHOO! Roses, and a sore tail.',
  'That winter was long and grey. The snow would not stop. The fires kept everyone warm, but nobody sang, and nobody smiled. Even the queen stared out of her window and sighed.',
  'Pip stood in the middle of the square. He felt a tickle. He did not hold his nose this time. Ah, ah, ah, AH-CHOO!',
  'Flowers flew everywhere! Tulips landed on the towers. Bluebells hung from the bridge. A daisy sat down on the queen’s nose, and she laughed out loud.',
  'Now the other dragons light the lamps, and Pip brings the spring. And if you ever find a daisy in the snow, you should say, “Bless you, Pip.”']),

('The Princess and the Squeaky Door', 'fairy', '3-4', 'fairy', 'Listening',
 'Something in the castle goes squeak. Princess Nila wants to know why.',
 array[
  'Princess Nila lived in a castle. It had one big door. And the door went SQUEAK!',
  '“Push it!” said the king. SQUEAK! “Pull it!” said the queen. SQUEAK! SQUEAK!',
  '“Shh,” said Nila. She put her ear on the door. She listened, and listened.',
  'Squeak, went the door. And then, very softly, something else went squeak!',
  'Nila looked down low. There was a tiny mouse, with a tiny bag. “I want to go out,” said the mouse. “But the door is too big!”',
  'So the king made a little door, just for the mouse. Open, shut. Open, shut. And it did not squeak at all.']),

('The Clockmaker’s Wish', 'fairy', '9-10', 'fairy', 'Using time well',
 'Odile builds a clock that can stop time, and discovers what it costs to keep a perfect moment.',
 array[
  'In the town of Tarn there lived a clockmaker’s apprentice named Odile, who never had enough time. There were always more gears to polish, more springs to wind and more questions to ask than there were hours in the day.',
  'So she built a clock of her own, in secret, from silver scraps and one drop of moonlight. When she pressed its smallest hand, the whole world stopped. Snowflakes hung in the air like beads. A dog in the street floated over a puddle, halfway through a jump.',
  'At first it was wonderful. Odile read nine books in a single afternoon that never ended. She finished every gear in the workshop. She walked through the silent market and nobody told her to hurry.',
  'Then came the lantern festival, the best night of the year. Her friends were laughing, her master was dancing, and golden light filled the square. “Let it stay like this,” Odile wished, and she pressed the smallest hand.',
  'Everything stopped. The laughter stopped too. Her master hung on one foot, smiling at nothing. Odile told her best friend a joke, and her best friend did not laugh. She sat alone among the lanterns for what might have been a week.',
  'She began to understand. The dancing was lovely because the song was going somewhere. A joke needed the moment after it. She had caught the festival the way you catch a butterfly, and it had stopped flying.',
  'Odile opened the silver clock and took out the drop of moonlight. It slid from her palm and up into the sky. The music crashed back. Her master’s foot came down. Her best friend blinked, and burst out laughing at the joke.',
  'Odile never did get more hours in the day. But she became the finest clockmaker in Tarn, and on every clock she made she carved the same small words: “Now is moving. Go with it.”']),

-- ---------------------------------------------------------------- Dinosaurs
('Tilda’s Big Footprint', 'dino', '3-4', 'dino', 'Growing up',
 'Tilda is a very small dinosaur. How can she make a very big footprint?',
 array[
  'Tilda was a small dinosaur. She had small feet. Pat, pat, pat.',
  'Papa had big feet. BOOM, BOOM, BOOM! He made big, big footprints in the mud.',
  '“I want a big footprint too,” said Tilda. She jumped up high. Splat! It was still small.',
  'Then it rained. Plip, plop! Papa’s footprint filled up with water. It was a pool!',
  '“Come in!” called Tilda. Splash went the frog. Splash went the turtle. Splash went Tilda!',
  '“One day my feet will be big,” said Tilda. “Yes,” said Papa. “And today they are just right for splashing.”']),

('The Dinosaur Who Was Afraid of Rain', 'dino', '5-6', 'dino', 'Facing fears',
 'Rumble is as big as a house, and he hides from every drop of rain.',
 array[
  'Rumble was a very big dinosaur. He was as big as a house. He was not afraid of volcanoes, or swamps, or things with teeth. But he was afraid of rain.',
  'When the first drop fell, plink, he ran for his cave. The ground shook. The trees shook. “It is only water,” said his friend Dot, who was as small as a coconut.',
  '“It goes plink,” said Rumble. “And I never know where the next plink will be.” Dot did not laugh. She thought about it. “Then let us guess,” she said.',
  'They sat at the mouth of the cave. “The next one will land on that leaf,” said Dot. Plink! It landed on a rock. “On that rock,” said Rumble. Plink! It landed on the leaf.',
  'They guessed and guessed. Rumble put one toe outside. Plink! “It got me!” he shouted. He waited to feel afraid. But his toe only felt cool, and a bit tickly.',
  'So he put out a foot. Then a knee. Then all of him, as big as a house. Rain ran down his back like a hundred tiny slides. “I guessed right!” he laughed. “It landed on ME!”',
  'Rumble still does not love thunder. But when it rains, the small animals all come running, because the best place to stay dry is under a dinosaur who is not afraid of rain.']),

('The Long-Neck Lookout', 'dino', '7-8', 'dino', 'Helping others',
 'Everyone teases Stretch about her long neck, until fog fills the valley.',
 array[
  'Stretch had the longest neck in the herd. It got caught in branches. It was cold in the mornings. And whenever anyone played hide-and-seek, she lost in four seconds.',
  '“How is the weather up there?” the others called. They thought it was very funny. They thought so every single day.',
  'In the cold season, the herd set out for the Warm Lakes. They were halfway across the valley when the fog came down. It was so thick that the three-horns bumped into the duck-bills, and the duck-bills bumped into themselves.',
  '“Which way are the lakes?” cried the leader. Nobody knew. Stretch lifted her head up, and up, and out of the top of the fog. Above it, the sky was perfectly blue.',
  '“I can see the hills,” she called down. “And there is water shining behind them! Hold on to my tail.” The leader held on to her tail. Somebody held on to his tail. Soon the whole herd was one long line.',
  'It was slow work. Stretch called out every rock and every puddle. “Step up. Step left. Mind the log!” When the littlest ones grew tired, she told them what the clouds looked like. “That one is a fish. That one is you, sneezing.”',
  'At sunset the fog melted, and there were the Warm Lakes, pink and gold. Everyone cheered. The leader looked up, a long way up. “I am sorry we teased you,” he said. “How is the weather up there?”',
  'This time he really wanted to know. “Clear,” said Stretch, smiling. “All the way to tomorrow.”']),

-- -------------------------------------------------------------------- Space
('The Rocket Made of Boxes', 'space', '3-4', 'space', 'Imagination',
 'One box, two boxes, three boxes. Where will Ollie’s rocket go?',
 array[
  'Ollie had a box. He had two boxes. He had three boxes! “I will make a rocket,” said Ollie.',
  'He put on a red nose. He put on a round window. He put Teddy in the front seat.',
  '“Five, four, three, two, one,” said Ollie. “WHOOSH!” Up, up, up they went.',
  '“Hello, Moon!” said Ollie. The moon was white and round. Teddy went bounce, bounce, bounce.',
  '“Hello, stars!” said Ollie. The stars went twinkle, twinkle. One star was yellow, just like the kitchen light.',
  '“Ollie! Dinner!” called Mum. “WHOOSH!” said Ollie. Down, down, down they came. And they were just in time for soup.']),

('Postcards from Planet Plum', 'space', '7-8', 'space', 'Curiosity',
 'Zara writes to the sky and does not expect an answer. Then a purple postcard arrives.',
 array[
  'Zara wrote a postcard to space. “Dear anybody,” it said. “What is it like there? From Zara, Earth.” She tied it to a balloon and let go. Then she forgot about it.',
  'Three weeks later, something purple dropped through her window. It was a postcard, and it smelled of jam. “Dear Zara Earth,” it said. “It is Tuesday here. It is always Tuesday. What is a balloon? From Oob, Planet Plum.”',
  'Zara wrote back at once. She drew a balloon. She explained Wednesdays. “What do you eat?” she asked. “Do you have a nose?”',
  '“We eat fog,” wrote Oob. “The morning fog is best. I have four noses, and one of them is only for Sundays, which I have never seen. Please send a Sunday.”',
  'How do you send a Sunday? Zara thought about it all week. She put in the smell of pancakes, on a paper napkin. She put in a drawing of slippers. She wrote down the sound of nobody hurrying.',
  'For a long time there was no answer. Zara checked the window every night. Perhaps the wind had taken it. Perhaps four noses were hard to please.',
  'Then the purple postcards came, not one but hundreds, falling past the window like leaves. “Dear Zara Earth! We opened your Sunday. The whole planet sat down. My fourth nose is so happy. What else do you have?”',
  'Zara sharpened her pencil and looked around her room, and her street, and her ordinary, extraordinary world. “Dear Oob,” she wrote. “Let me tell you about puddles.”']),

('The Quiet Star', 'space', '9-10', 'space', 'Everyone matters',
 'The smallest star wants to shine like the famous ones, until a lost ship needs her light.',
 array[
  'At the ragged edge of the galaxy, where the maps go blank, there was a small star called Wren. She did not blaze like Sirius. She did not belong to a constellation. On most star charts she was mistaken for a speck of dust.',
  '“What is the point of a light that nobody sees?” she asked the comet, who passed by every seventy years and was the only one she ever talked to. “I could not say,” said the comet. “But I always know I am nearly home when I see you.”',
  'Wren did not think that counted. She tried to burn brighter and only made herself tired. She tried to flicker in an interesting way. Nobody wrote it down.',
  'Then one night a ship came drifting out of the dark. Its engines were cold and its screens were black. Inside, Captain Imani and her crew were steering by the windows, and in every window there were ten thousand blazing stars, all shouting at once.',
  '“They are too bright,” said the pilot. “I cannot tell one from another.” Imani turned away from the glare to the empty side of the sky. And there, all on its own, was one small, steady light.',
  '“That one,” she said. “It does not flicker. It does not crowd. We can steer by that one.” So they kept Wren in the centre of the window, hour after hour, and followed her straight as a string.',
  'Just past Wren lay the repair station, exactly where the captain had hoped. Before they docked, Imani took out the old star chart. She rubbed away the speck of dust that was not dust, and wrote a name in ink.',
  'Ships go that way often now. They call her the Harbour Star. Wren is no bigger than she was, and no brighter. But when the comet came round again, he found her humming. “Nearly home,” he said. “Yes,” said Wren. “You are.”']),

-- ------------------------------------------------------------------ Bedtime
('Owl Stays Up', 'bed', '3-4', 'owl', 'Rest',
 'Everyone is going to sleep. Little Owl is just waking up.',
 array[
  'The sun went down. “Good night,” said Rabbit. “Good night,” said Squirrel. But Little Owl was wide awake.',
  '“Who will play with me?” said Little Owl. “Whoo? Whoo?” Nobody said a word. They were all asleep.',
  '“I will play,” said the moon. She shone on the pond. Little Owl chased the light, left and right.',
  '“I will play,” said the wind. It made the leaves dance. Little Owl danced too, round and round.',
  'Then the sky turned pink. Little Owl gave a big, big yawn. “Good morning,” said Rabbit. “Good morning,” said Squirrel.',
  '“Good night,” said Little Owl. She tucked her head under her wing. And soon she was fast asleep.']),

('The Blanket of Night', 'bed', '5-6', 'bed', 'Feeling safe',
 'Every evening, Grandmother Night sews a blanket big enough for the whole world.',
 array[
  'High above the clouds lives Grandmother Night. She has silver hair and a very long needle. Every evening, she sews a blanket for the whole world.',
  'First she takes some blue from the end of the day. It is soft and a little bit sleepy. She spreads it over the hills, and the sheep lie down.',
  'Next she takes some purple from the shadows. She spreads it over the sea, and the boats stop rocking. Hush, say the waves. Hush.',
  'Then she sews on the stars, one stitch at a time. There is one for every child, so nobody is ever left out. Can you guess which one is yours?',
  'Sometimes a child calls out, “It is too dark!” Then Grandmother Night lifts one corner of the blanket and lets the moon peep in. “There,” she says. “Is that better?”',
  'Last of all, she tucks in the edges. She tucks in the towns. She tucks in the trees. She tucks in your street, and your house, and your bed.',
  'And when everyone is warm, she puts down her needle and closes her eyes. Good night, hills. Good night, sea. Good night, you.']),

('The Night Train to Morning', 'bed', '7-8', 'bed', 'Letting go of worries',
 'A quiet train stops outside Sam’s window. The ticket costs one worry.',
 array[
  'Sam could not sleep. Tomorrow was the first day at a new school, and his thoughts were going round and round like socks in a washing machine.',
  'At ten o’clock, a train stopped outside his window. It made no noise at all. A conductor in a dark blue coat leaned out. “Night Train to Morning,” she said softly. “The ticket is one worry, please.”',
  'Sam had plenty. “What if nobody talks to me?” he said. The conductor held out her hand, and the worry dropped into it, small and grey as a pebble. She put it in her pocket. “All aboard,” she said.',
  'The seats were as soft as pillows. Outside, the sleeping town slid by, then fields, then a river full of stars. A badger across the aisle was knitting. “First day of a new burrow,” he said. “I paid with a worry about the neighbours.”',
  'At each stop, somebody else climbed on. A teacher gave the conductor a worry about forgetting names. A girl with a yellow bag gave her a worry about being new. She sat down next to Sam. “Me too,” said Sam.',
  '“What do you do with them all?” Sam asked the conductor, yawning. She opened the door at the end of the train. The worries lay in the moonlight, and one by one they were turning into small white birds and flying off.',
  'The wheels went slower and slower. Hush-a-hush. Hush-a-hush. Sam’s eyes went slower too. The last thing he saw was a thin gold line at the edge of the sky.',
  'In the morning, Sam walked into his new classroom. By the window sat a girl with a yellow bag. She looked at him for a moment, as if she was remembering a dream. Then she moved over to make room.'])

),

saved as (
  insert into public.stories
    (title, category_id, age_band, cover_art, moral, summary, reading_minutes, source, status, is_public)
  select title, category_id, age_band, cover_art, moral, summary,
    ceil(cardinality(regexp_split_to_array(array_to_string(pages, ' '), '\s+')) / 110.0),
    'curated', 'approved', true
  from seed
  on conflict (title) where source = 'curated' do update set
    category_id = excluded.category_id,
    age_band = excluded.age_band,
    cover_art = excluded.cover_art,
    moral = excluded.moral,
    summary = excluded.summary,
    reading_minutes = excluded.reading_minutes,
    status = excluded.status,
    is_public = excluded.is_public
  returning id, title
)

insert into public.story_pages (story_id, page_no, text)
select saved.id, page.page_no, page.text
from saved
join seed using (title)
cross join lateral unnest(seed.pages) with ordinality as page (text, page_no)
on conflict (story_id, page_no) do update set text = excluded.text;
