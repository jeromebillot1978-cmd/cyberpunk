/* =========================================================
   BANQUE DE QUESTIONS — quiz « seconde chance » (anglais + français)
   ---------------------------------------------------------
   Utilisée par index.html quand le joueur perd sa vie :
   une question tirée au hasard, 4 réponses mélangées.

   Format d'une question :
     { cat: 'CATÉGORIE', en: ['Question?', 'GOOD', 'wrong', 'wrong', 'wrong'],
                         fr: ['Question ?', 'BONNE', 'fausse', 'fausse', 'fausse'] }
   ➜ La bonne réponse est TOUJOURS la première après la question :
     le jeu mélange l'ordre à l'affichage.
   ➜ Catégories : HISTORY, GEOGRAPHY, SCIENCE, SPACE, SPORT, TECH,
     MOVIES, ARTS, BOOKS, MUSIC, NATURE, MISC (traduites dans js/i18n.js).
   ➜ Pas de guerre, politique, religion, violence ni cryptomonnaie
     (règles de contenu Playgama 4.1).
   ========================================================= */
window.SP_QUIZ_QUESTIONS = [
  /* ---------- HISTOIRE ---------- */
  { cat: 'HISTORY', en: ['In what year did humans first walk on the Moon?', '1969', '1965', '1972', '1959'], fr: ['En quelle année l\'homme a-t-il marché sur la Lune pour la première fois ?', '1969', '1965', '1972', '1959'] },
  { cat: 'HISTORY', en: ['Which civilization built Machu Picchu?', 'The Incas', 'The Aztecs', 'The Maya', 'The Olmecs'], fr: ['Quelle civilisation a bâti la cité de Machu Picchu ?', 'Les Incas', 'Les Aztèques', 'Les Mayas', 'Les Olmèques'] },
  { cat: 'HISTORY', en: ['Who invented the hot-air balloon in 1783?', 'The Montgolfier brothers', 'The Lumière brothers', 'The Wright brothers', 'The Grimm brothers'], fr: ['Qui a inventé la montgolfière en 1783 ?', 'Les frères Montgolfier', 'Les frères Lumière', 'Les frères Wright', 'Les frères Goncourt'] },
  { cat: 'HISTORY', en: ['Which ancient wonder stood in the Egyptian city of Giza?', 'The Great Pyramid', 'The Colossus', 'The Lighthouse', 'The Hanging Gardens'], fr: ['Quelle merveille antique se trouve à Gizeh, en Égypte ?', 'La Grande Pyramide', 'Le Colosse', 'Le Phare', 'Les Jardins suspendus'] },
  { cat: 'HISTORY', en: ['Who made the first powered airplane flight in 1903?', 'The Wright brothers', 'Louis Blériot', 'Charles Lindbergh', 'Santos-Dumont'], fr: ['Qui a réalisé le premier vol en avion motorisé en 1903 ?', 'Les frères Wright', 'Louis Blériot', 'Charles Lindbergh', 'Santos-Dumont'] },
  { cat: 'HISTORY', en: ['In what year was the Eiffel Tower completed?', '1889', '1850', '1900', '1925'], fr: ['En quelle année la tour Eiffel a-t-elle été achevée ?', '1889', '1850', '1900', '1925'] },
  { cat: 'HISTORY', en: ['Which city was the heart of the Roman Empire?', 'Rome', 'Athens', 'Alexandria', 'Carthage'], fr: ['Quelle ville était le cœur de l\'Empire romain ?', 'Rome', 'Athènes', 'Alexandrie', 'Carthage'] },
  { cat: 'HISTORY', en: ['Who invented the printing press with movable type in Europe?', 'Johannes Gutenberg', 'Leonardo da Vinci', 'Isaac Newton', 'Galileo'], fr: ['Qui a inventé l\'imprimerie à caractères mobiles en Europe ?', 'Gutenberg', 'Léonard de Vinci', 'Isaac Newton', 'Galilée'] },

  /* ---------- GÉOGRAPHIE ---------- */
  { cat: 'GEOGRAPHY', en: ['What is the capital of Australia?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'], fr: ['Quelle est la capitale de l\'Australie ?', 'Canberra', 'Sydney', 'Melbourne', 'Perth'] },
  { cat: 'GEOGRAPHY', en: ['What is the largest ocean in the world?', 'The Pacific', 'The Atlantic', 'The Indian Ocean', 'The Arctic'], fr: ['Quel est le plus grand océan du monde ?', 'L\'océan Pacifique', 'L\'océan Atlantique', 'L\'océan Indien', 'L\'océan Arctique'] },
  { cat: 'GEOGRAPHY', en: ['What is the highest mountain in the world?', 'Mount Everest', 'K2', 'Mont Blanc', 'Kilimanjaro'], fr: ['Quel est le plus haut sommet du monde ?', 'L\'Everest', 'Le K2', 'Le mont Blanc', 'Le Kilimandjaro'] },
  { cat: 'GEOGRAPHY', en: ['In which country is the city of Marrakesh?', 'Morocco', 'Tunisia', 'Algeria', 'Egypt'], fr: ['Dans quel pays se trouve la ville de Marrakech ?', 'Le Maroc', 'La Tunisie', 'L\'Algérie', 'L\'Égypte'] },
  { cat: 'GEOGRAPHY', en: ['What is the capital of Canada?', 'Ottawa', 'Toronto', 'Montreal', 'Vancouver'], fr: ['Quelle est la capitale du Canada ?', 'Ottawa', 'Toronto', 'Montréal', 'Vancouver'] },
  { cat: 'GEOGRAPHY', en: ['What is the largest hot desert in the world?', 'The Sahara', 'The Gobi', 'The Kalahari', 'The Atacama'], fr: ['Quel est le plus grand désert chaud du monde ?', 'Le Sahara', 'Le désert de Gobi', 'Le Kalahari', 'L\'Atacama'] },
  { cat: 'GEOGRAPHY', en: ['Which country is shaped like a boot?', 'Italy', 'Greece', 'Portugal', 'Chile'], fr: ['Quel pays a la forme d\'une botte ?', 'L\'Italie', 'La Grèce', 'Le Portugal', 'Le Chili'] },
  { cat: 'GEOGRAPHY', en: ['What is the capital of Japan?', 'Tokyo', 'Kyoto', 'Osaka', 'Seoul'], fr: ['Quelle est la capitale du Japon ?', 'Tokyo', 'Kyoto', 'Osaka', 'Séoul'] },
  { cat: 'GEOGRAPHY', en: ['What is the longest river in France?', 'The Loire', 'The Seine', 'The Rhône', 'The Garonne'], fr: ['Quel est le plus long fleuve de France ?', 'La Loire', 'La Seine', 'Le Rhône', 'La Garonne'] },
  { cat: 'GEOGRAPHY', en: ['Which continent is Brazil in?', 'South America', 'Africa', 'North America', 'Oceania'], fr: ['Sur quel continent se trouve le Brésil ?', 'L\'Amérique du Sud', 'L\'Afrique', 'L\'Amérique du Nord', 'L\'Océanie'] },
  { cat: 'GEOGRAPHY', en: ['How many continents are usually counted on Earth?', '7', '5', '6', '9'], fr: ['Combien de continents compte-t-on généralement sur Terre ?', '7', '5', '6', '9'] },
  { cat: 'GEOGRAPHY', en: ['What is the capital of Spain?', 'Madrid', 'Barcelona', 'Seville', 'Lisbon'], fr: ['Quelle est la capitale de l\'Espagne ?', 'Madrid', 'Barcelone', 'Séville', 'Lisbonne'] },
  { cat: 'GEOGRAPHY', en: ['Which river flows through London?', 'The Thames', 'The Seine', 'The Danube', 'The Rhine'], fr: ['Quel fleuve traverse Londres ?', 'La Tamise', 'La Seine', 'Le Danube', 'Le Rhin'] },

  /* ---------- SCIENCES ---------- */
  { cat: 'SCIENCE', en: ['What is the chemical symbol for gold?', 'Au', 'Ag', 'Go', 'Fe'], fr: ['Quel est le symbole chimique de l\'or ?', 'Au', 'Ag', 'Or', 'Fe'] },
  { cat: 'SCIENCE', en: ['How many bones are in the adult human skeleton?', '206', '186', '226', '306'], fr: ['Combien d\'os compte le squelette d\'un adulte ?', '206', '186', '226', '306'] },
  { cat: 'SCIENCE', en: ['Which gas do plants absorb for photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Nitrogen', 'Helium'], fr: ['Quel gaz les plantes absorbent-elles pour la photosynthèse ?', 'Le dioxyde de carbone', 'L\'oxygène', 'L\'azote', 'L\'hélium'] },
  { cat: 'SCIENCE', en: ['At what temperature does water boil at sea level?', '100 °C', '90 °C', '120 °C', '80 °C'], fr: ['À quelle température l\'eau bout-elle au niveau de la mer ?', '100 °C', '90 °C', '120 °C', '80 °C'] },
  { cat: 'SCIENCE', en: ['Who developed the theory of relativity?', 'Albert Einstein', 'Isaac Newton', 'Galileo', 'Marie Curie'], fr: ['Qui a formulé la théorie de la relativité ?', 'Albert Einstein', 'Isaac Newton', 'Galilée', 'Marie Curie'] },
  { cat: 'SCIENCE', en: ['What is the chemical formula of water?', 'H₂O', 'CO₂', 'O₂', 'NaCl'], fr: ['Quelle est la formule chimique de l\'eau ?', 'H₂O', 'CO₂', 'O₂', 'NaCl'] },
  { cat: 'SCIENCE', en: ['What is the approximate speed of light in a vacuum?', '300,000 km/s', '30,000 km/s', '3,000 km/s', '1,000,000 km/s'], fr: ['Quelle est la vitesse approximative de la lumière dans le vide ?', '300 000 km/s', '30 000 km/s', '3 000 km/s', '1 000 000 km/s'] },
  { cat: 'SCIENCE', en: ['Which scientist won two Nobel Prizes, in physics and chemistry?', 'Marie Curie', 'Rosalind Franklin', 'Ada Lovelace', 'Lise Meitner'], fr: ['Quelle scientifique a reçu deux prix Nobel (physique et chimie) ?', 'Marie Curie', 'Rosalind Franklin', 'Ada Lovelace', 'Irène Joliot-Curie'] },
  { cat: 'SCIENCE', en: ['Why does a hot-air balloon rise?', 'Hot air is lighter than cold air', 'The basket is magnetic', 'Wind pushes it up', 'The fabric is made of helium'], fr: ['Pourquoi une montgolfière s\'élève-t-elle ?', 'L\'air chaud est plus léger que l\'air froid', 'La nacelle est aimantée', 'Le vent la pousse vers le haut', 'Le tissu contient de l\'hélium'] },
  { cat: 'SCIENCE', en: ['Which organ pumps blood around the body?', 'The heart', 'The lungs', 'The liver', 'The brain'], fr: ['Quel organe fait circuler le sang dans le corps ?', 'Le cœur', 'Les poumons', 'Le foie', 'Le cerveau'] },
  { cat: 'SCIENCE', en: ['What do bees make?', 'Honey', 'Milk', 'Silk', 'Wax only'], fr: ['Que fabriquent les abeilles ?', 'Du miel', 'Du lait', 'De la soie', 'Uniquement de la cire'] },
  { cat: 'SCIENCE', en: ['What is the hardest natural material?', 'Diamond', 'Iron', 'Granite', 'Quartz'], fr: ['Quel est le matériau naturel le plus dur ?', 'Le diamant', 'Le fer', 'Le granit', 'Le quartz'] },

  /* ---------- ESPACE ---------- */
  { cat: 'SPACE', en: ['Which planet is closest to the Sun?', 'Mercury', 'Venus', 'Mars', 'Earth'], fr: ['Quelle planète est la plus proche du Soleil ?', 'Mercure', 'Vénus', 'Mars', 'La Terre'] },
  { cat: 'SPACE', en: ['Which planet is called the "Red Planet"?', 'Mars', 'Jupiter', 'Venus', 'Saturn'], fr: ['Quelle planète est surnommée la « planète rouge » ?', 'Mars', 'Jupiter', 'Vénus', 'Saturne'] },
  { cat: 'SPACE', en: ['What is the largest planet in the Solar System?', 'Jupiter', 'Saturn', 'Neptune', 'Earth'], fr: ['Quelle est la plus grande planète du système solaire ?', 'Jupiter', 'Saturne', 'Neptune', 'La Terre'] },
  { cat: 'SPACE', en: ['What is the name of our galaxy?', 'The Milky Way', 'Andromeda', 'The Large Magellanic Cloud', 'The Sombrero'], fr: ['Comment s\'appelle notre galaxie ?', 'La Voie lactée', 'Andromède', 'Le Grand Nuage de Magellan', 'Le Sombrero'] },
  { cat: 'SPACE', en: ['Who was the first human in space, in 1961?', 'Yuri Gagarin', 'Neil Armstrong', 'Buzz Aldrin', 'John Glenn'], fr: ['Qui fut le premier humain envoyé dans l\'espace, en 1961 ?', 'Youri Gagarine', 'Neil Armstrong', 'Buzz Aldrin', 'Thomas Pesquet'] },
  { cat: 'SPACE', en: ['Which planet is famous for its bright rings?', 'Saturn', 'Mars', 'Mercury', 'Venus'], fr: ['Quelle planète est célèbre pour ses anneaux brillants ?', 'Saturne', 'Mars', 'Mercure', 'Vénus'] },
  { cat: 'SPACE', en: ['What is the Sun?', 'A star', 'A planet', 'A comet', 'A moon'], fr: ['Qu\'est-ce que le Soleil ?', 'Une étoile', 'Une planète', 'Une comète', 'Une lune'] },

  /* ---------- SPORT ---------- */
  { cat: 'SPORT', en: ['How many players does a soccer team have on the field?', '11', '10', '9', '12'], fr: ['Combien de joueurs une équipe de football aligne-t-elle sur le terrain ?', '11', '10', '9', '12'] },
  { cat: 'SPORT', en: ['In which sport do you use a shuttlecock?', 'Badminton', 'Tennis', 'Squash', 'Table tennis'], fr: ['Dans quel sport utilise-t-on un volant ?', 'Le badminton', 'Le tennis', 'Le squash', 'Le tennis de table'] },
  { cat: 'SPORT', en: ['Which city hosted the 2024 Summer Olympics?', 'Paris', 'Los Angeles', 'Tokyo', 'London'], fr: ['Quelle ville a accueilli les Jeux olympiques d\'été de 2024 ?', 'Paris', 'Los Angeles', 'Tokyo', 'Londres'] },
  { cat: 'SPORT', en: ['How many points is a try worth in rugby union?', '5', '3', '4', '7'], fr: ['Combien de points rapporte un essai au rugby à XV ?', '5', '3', '4', '7'] },
  { cat: 'SPORT', en: ['Which famous cycling race traditionally ends in Paris?', 'The Tour de France', 'Paris–Roubaix', 'The Giro d\'Italia', 'The Vuelta'], fr: ['Quelle course cycliste se termine traditionnellement sur les Champs-Élysées ?', 'Le Tour de France', 'Paris-Roubaix', 'Le Tour d\'Italie', 'Le Tour d\'Espagne'] },
  { cat: 'SPORT', en: ['How long is regulation time in an NBA game?', '48 minutes', '40 minutes', '60 minutes', '90 minutes'], fr: ['Combien de minutes dure le temps réglementaire d\'un match de NBA ?', '48 minutes', '40 minutes', '60 minutes', '90 minutes'] },
  { cat: 'SPORT', en: ['Which Grand Slam tennis tournament is played on clay?', 'Roland-Garros', 'Wimbledon', 'The US Open', 'The Australian Open'], fr: ['Quel tournoi du Grand Chelem se joue sur terre battue ?', 'Roland-Garros', 'Wimbledon', 'L\'US Open', 'L\'Open d\'Australie'] },
  { cat: 'SPORT', en: ['How many rings are on the Olympic flag?', '5', '4', '6', '7'], fr: ['Combien d\'anneaux figurent sur le drapeau olympique ?', '5', '4', '6', '7'] },

  /* ---------- INFORMATIQUE ---------- */
  { cat: 'TECH', en: ['What does "HTML" stand for?', 'HyperText Markup Language', 'High Tech Modern Language', 'HyperTransfer Machine Language', 'Home Tool Markup Language'], fr: ['Que signifie « HTML » ?', 'HyperText Markup Language', 'High Tech Modern Language', 'HyperTransfer Machine Language', 'Home Tool Markup Language'] },
  { cat: 'TECH', en: ['How many bits are in a byte?', '8', '4', '16', '10'], fr: ['Combien de bits y a-t-il dans un octet ?', '8', '4', '16', '10'] },
  { cat: 'TECH', en: ['Which language makes web pages interactive in the browser?', 'JavaScript', 'HTML', 'CSS', 'SQL'], fr: ['Quel langage rend les pages web interactives dans le navigateur ?', 'JavaScript', 'HTML', 'CSS', 'SQL'] },
  { cat: 'TECH', en: ['What does "CPU" stand for?', 'Central Processing Unit', 'Computer Power Unit', 'Central Program Utility', 'Core Personal Unit'], fr: ['Que signifie « CPU » ?', 'Central Processing Unit', 'Computer Power Unit', 'Central Program Utility', 'Core Personal Unit'] },
  { cat: 'TECH', en: ['What do the letters "www" in a web address stand for?', 'World Wide Web', 'Wide World Web', 'Web World Wide', 'World Web Wire'], fr: ['Que signifient les lettres « www » d\'une adresse web ?', 'World Wide Web', 'Wide World Web', 'Web World Wide', 'World Web Wire'] },
  { cat: 'TECH', en: ['Who is often called the first computer programmer?', 'Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Charles Babbage'], fr: ['Qui est souvent considérée comme la première programmeuse de l\'histoire ?', 'Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Charles Babbage'] },
  { cat: 'TECH', en: ['Which color is NOT one of the screen pixel primaries (RGB)?', 'Yellow', 'Red', 'Green', 'Blue'], fr: ['Quelle couleur ne fait PAS partie des primaires d\'un pixel d\'écran (RVB) ?', 'Le jaune', 'Le rouge', 'Le vert', 'Le bleu'] },

  /* ---------- CINÉMA ---------- */
  { cat: 'MOVIES', en: ['Who directed the movie "Titanic" (1997)?', 'James Cameron', 'Steven Spielberg', 'Ridley Scott', 'Christopher Nolan'], fr: ['Qui a réalisé le film « Titanic » (1997) ?', 'James Cameron', 'Steven Spielberg', 'Ridley Scott', 'Christopher Nolan'] },
  { cat: 'MOVIES', en: ['Which 1982 Ridley Scott film is a cyberpunk classic?', 'Blade Runner', 'The Matrix', 'Tron', 'Alien'], fr: ['Quel film de Ridley Scott (1982) est une référence du cyberpunk ?', 'Blade Runner', 'Matrix', 'Tron', 'Alien'] },
  { cat: 'MOVIES', en: ['Which top award is given at the Cannes Film Festival?', 'The Palme d\'Or', 'The Golden Bear', 'The Golden Lion', 'The Oscar'], fr: ['Quelle récompense suprême est remise au Festival de Cannes ?', 'La Palme d\'or', 'L\'Ours d\'or', 'Le Lion d\'or', 'Le César'] },
  { cat: 'MOVIES', en: ['Which studio made "Toy Story" (1995), the first fully computer-animated feature film?', 'Pixar', 'DreamWorks', 'Blue Sky', 'Illumination'], fr: ['Quel studio a produit « Toy Story » (1995), premier long métrage entièrement en images de synthèse ?', 'Pixar', 'DreamWorks', 'Blue Sky', 'Illumination'] },
  { cat: 'MOVIES', en: ['In which city is Hollywood located?', 'Los Angeles', 'New York', 'Chicago', 'San Francisco'], fr: ['Dans quelle ville se trouve Hollywood ?', 'Los Angeles', 'New York', 'Chicago', 'San Francisco'] },

  /* ---------- ARTS, LITTÉRATURE, MUSIQUE ---------- */
  { cat: 'ARTS', en: ['Who painted the "Mona Lisa"?', 'Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Botticelli'], fr: ['Qui a peint « La Joconde » ?', 'Léonard de Vinci', 'Michel-Ange', 'Raphaël', 'Botticelli'] },
  { cat: 'ARTS', en: ['Who painted "The Starry Night"?', 'Vincent van Gogh', 'Claude Monet', 'Pablo Picasso', 'Salvador Dalí'], fr: ['Qui a peint « La Nuit étoilée » ?', 'Vincent van Gogh', 'Claude Monet', 'Pablo Picasso', 'Salvador Dalí'] },
  { cat: 'ARTS', en: ['Which three colors are the traditional painter\'s primaries?', 'Red, yellow, blue', 'Red, green, blue', 'Black, white, grey', 'Orange, green, purple'], fr: ['Quelles sont les trois couleurs primaires traditionnelles du peintre ?', 'Rouge, jaune, bleu', 'Rouge, vert, bleu', 'Noir, blanc, gris', 'Orange, vert, violet'] },
  { cat: 'BOOKS', en: ['Who wrote "Les Misérables"?', 'Victor Hugo', 'Émile Zola', 'Honoré de Balzac', 'Alexandre Dumas'], fr: ['Qui a écrit « Les Misérables » ?', 'Victor Hugo', 'Émile Zola', 'Honoré de Balzac', 'Alexandre Dumas'] },
  { cat: 'BOOKS', en: ['Who wrote "The Little Prince"?', 'Antoine de Saint-Exupéry', 'Jules Verne', 'Albert Camus', 'Lewis Carroll'], fr: ['Qui a écrit « Le Petit Prince » ?', 'Antoine de Saint-Exupéry', 'Jules Verne', 'Albert Camus', 'Jacques Prévert'] },
  { cat: 'BOOKS', en: ['Who wrote "Twenty Thousand Leagues Under the Seas"?', 'Jules Verne', 'H. G. Wells', 'Alexandre Dumas', 'Mark Twain'], fr: ['Qui est l\'auteur de « Vingt Mille Lieues sous les mers » ?', 'Jules Verne', 'Victor Hugo', 'Alexandre Dumas', 'Guy de Maupassant'] },
  { cat: 'BOOKS', en: ['In which Jules Verne novel do travelers go around the world in 80 days?', 'Around the World in Eighty Days', 'Five Weeks in a Balloon', 'Journey to the Center of the Earth', 'The Mysterious Island'], fr: ['Dans quel roman de Jules Verne fait-on le tour du monde en 80 jours ?', 'Le Tour du monde en quatre-vingts jours', 'Cinq Semaines en ballon', 'Voyage au centre de la Terre', 'L\'Île mystérieuse'] },
  { cat: 'MUSIC', en: ['How many strings does a classical guitar have?', '6', '4', '5', '7'], fr: ['Combien de cordes compte une guitare classique ?', '6', '4', '5', '7'] },
  { cat: 'MUSIC', en: ['Which composer, who became deaf, wrote the 9th Symphony and its "Ode to Joy"?', 'Ludwig van Beethoven', 'Wolfgang Amadeus Mozart', 'Johann Sebastian Bach', 'Frédéric Chopin'], fr: ['Quel compositeur, devenu sourd, a écrit la 9e Symphonie et son « Ode à la joie » ?', 'Ludwig van Beethoven', 'Wolfgang Amadeus Mozart', 'Jean-Sébastien Bach', 'Frédéric Chopin'] },
  { cat: 'MUSIC', en: ['How many keys does a standard piano have?', '88', '76', '64', '100'], fr: ['Combien de touches compte un piano standard ?', '88', '76', '64', '100'] },

  /* ---------- NATURE & DIVERS ---------- */
  { cat: 'NATURE', en: ['What is the largest animal in the world?', 'The blue whale', 'The African elephant', 'The giraffe', 'The sperm whale'], fr: ['Quel est le plus grand animal du monde ?', 'La baleine bleue', 'L\'éléphant d\'Afrique', 'La girafe', 'Le cachalot'] },
  { cat: 'NATURE', en: ['How many legs does a spider have?', '8', '6', '10', '12'], fr: ['Combien de pattes possède une araignée ?', '8', '6', '10', '12'] },
  { cat: 'NATURE', en: ['What is the fastest land animal?', 'The cheetah', 'The lion', 'The antelope', 'The greyhound'], fr: ['Quel est l\'animal terrestre le plus rapide ?', 'Le guépard', 'Le lion', 'L\'antilope', 'Le lévrier'] },
  { cat: 'NATURE', en: ['Which flightless bird lives in Antarctica?', 'The emperor penguin', 'The puffin', 'The ostrich', 'The albatross'], fr: ['Quel oiseau incapable de voler vit en Antarctique ?', 'Le manchot empereur', 'Le macareux', 'L\'autruche', 'L\'albatros'] },
  { cat: 'NATURE', en: ['What do caterpillars turn into?', 'Butterflies', 'Bees', 'Beetles', 'Spiders'], fr: ['En quoi se transforment les chenilles ?', 'En papillons', 'En abeilles', 'En scarabées', 'En araignées'] },
  { cat: 'NATURE', en: ['Which animal is known as the "king of the jungle"?', 'The lion', 'The tiger', 'The gorilla', 'The elephant'], fr: ['Quel animal est surnommé le « roi de la jungle » ?', 'Le lion', 'Le tigre', 'Le gorille', 'L\'éléphant'] },
  { cat: 'MISC', en: ['How many days are in a leap year?', '366', '365', '364', '367'], fr: ['Combien de jours compte une année bissextile ?', '366', '365', '364', '367'] },
  { cat: 'MISC', en: ['How many minutes are in an hour?', '60', '100', '30', '90'], fr: ['Combien de minutes y a-t-il dans une heure ?', '60', '100', '30', '90'] },
  { cat: 'MISC', en: ['Which color do you get by mixing blue and yellow paint?', 'Green', 'Purple', 'Orange', 'Brown'], fr: ['Quelle couleur obtient-on en mélangeant de la peinture bleue et jaune ?', 'Le vert', 'Le violet', 'L\'orange', 'Le marron'] },
  { cat: 'MISC', en: ['How many sides does a hexagon have?', '6', '5', '7', '8'], fr: ['Combien de côtés a un hexagone ?', '6', '5', '7', '8'] },
];
