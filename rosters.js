const CLUB_ROSTERS = {
  "ARSENAL": [
    // Darvozabonlar
    ["David Raya","GK",88,1],
    ["Kepa Arrizabalaga","GK",82,13],
    ["Illan Meslier","GK",79,30],
    ["Jack Porter","GK",65,55],

    // Himoyachilar
    ["William Saliba","DEF",90,2],
    ["Cristhian Mosquera","DEF",82,3],
    ["Ben White","DEF",85,4],
    ["Piero Hincapie","DEF",86,5],
    ["Gabriel Magalhaes","DEF",89,6],
    ["Jurrien Timber","DEF",87,12],
    ["Ezri Konsa","DEF",83,15],
    ["Riccardo Calafiori","DEF",85,33],
    ["Myles Lewis-Skelly","DEF",82,49],

    // Yarim himoyachilar
    ["Martin Odegaard","MID",90,8],
    ["Eberechi Eze","MID",87,10],
    ["Mikel Merino","MID",84,23],
    ["Martin Zubimendi","MID",87,36],
    ["Bruno Guimaraes","MID",88,39],
    ["Declan Rice","MID",91,41],

    // Hujumchilar
    ["Bukayo Saka","FWD",92,7],
    ["Viktor Gyokeres","FWD",89,14],
    ["Christos Tzolis","FWD",83,17],
    ["Noni Madueke","FWD",85,20],
    ["Kai Havertz","FWD",87,29],
    ["Max Dowman","FWD",76,56]
  ],
    "MANCHESTER CITY": [
    // Darvozabonlar
    ["Gianluigi Donnarumma","GK",91,1],
    ["Marcus Bettinelli","GK",75,13],
    ["Geronimo Rulli","GK",83,28],

    // Himoyachilar
    ["Ruben Dias","DEF",90,3],
    ["Marc Guehi","DEF",88,6],
    ["Rayan Ait-Nouri","DEF",85,21],
    ["Vitor Reis","DEF",80,22],
    ["Josko Gvardiol","DEF",89,24],
    ["Abdukodir Khusanov","DEF",84,45],
    ["Kaden Braithwaite","DEF",72,61],
    ["Rico Lewis","DEF",84,82],
    ["Matheus Nunes","DEF",83,27],

    // Yarim himoyachilar
    ["Elliot Anderson","MID",86,5],
    ["Mateo Kovacic","MID",85,8],
    ["Rayan Cherki","MID",88,10],
    ["Enzo Fernandez","MID",89,17],
    ["Ayyoub Bouaddi","MID",78,32],
    ["Nico O'Reilly","MID",83,33],
    ["Phil Foden","MID",91,47],
    ["Floyd Samba","MID",72,75],

    // Hujumchilar
    ["Iliman Ndiaye","FWD",86,7],
    ["Erling Haaland","FWD",94,9],
    ["Jeremy Doku","FWD",87,11],
    ["Allan Elias","FWD",82,37],
    ["Antoine Semenyo","FWD",87,42],
    ["Ryan McAidoo","FWD",73,56]
  ],
    "LIVERPOOL": [
    // Darvozabonlar
    ["Alisson Becker","GK",91,1],
    ["Giorgi Mamardashvili","GK",87,25],
    ["Freddie Woodman","GK",76,28],
    ["Vitezslav Jaros","GK",75,56],
    ["Harvey Davies","GK",70,95],

    // Himoyachilar
    ["Joe Gomez","DEF",84,2],
    ["Virgil van Dijk","DEF",92,4],
    ["Jeremy Jacquet","DEF",83,5],
    ["Milos Kerkez","DEF",86,6],
    ["Conor Bradley","DEF",83,12],
    ["Giovanni Leoni","DEF",80,15],
    ["Kostas Tsimikas","DEF",82,21],
    ["Jeremie Frimpong","DEF",88,30],
    ["Ronald Araujo","DEF",88,33],
    ["Luke Chambers","DEF",74,44],

    // Yarim himoyachilar
    ["Wataru Endo","MID",82,3],
    ["Florian Wirtz","MID",92,7],
    ["Dominik Szoboszlai","MID",90,8],
    ["Alexis Mac Allister","MID",90,10],
    ["Ryan Gravenberch","MID",88,38],
    ["Trey Nyoni","MID",76,42],
    ["James McConnell","MID",74,53],

    // Hujumchilar
    ["Alexander Isak","FWD",92,9],
    ["Federico Chiesa","FWD",84,14],
    ["Cody Gakpo","FWD",88,18],
    ["Hugo Ekitike","FWD",88,22],
    ["Victor Munoz","FWD",80,23],
    ["Bradley Barcola","FWD",89,29],
    ["Lewis Koumas","FWD",76,67],
    ["Rio Ngumoha","FWD",78,73],
    ["Jayden Danns","FWD",75,76]
  ],
    "CHELSEA": [
    // Darvozabonlar
    ["Emiliano Martinez","GK",89,1],
    ["Teddy Sharman-Lowe","GK",72,28],
    ["Mike Penders","GK",80,39],
    ["Gabriel Slonina","GK",75,44],

    // Himoyachilar
    ["Marco Palestra","DEF",84,2],
    ["Wesley Fofana","DEF",86,3],
    ["Maxence Lacroix","DEF",86,5],
    ["Levi Colwill","DEF",87,6],
    ["Jorrel Hato","DEF",85,21],
    ["Reece James","DEF",89,24],
    ["Malo Gusto","DEF",85,27],
    ["Pep Chavarria","DEF",78,29],
    ["Aaron Anselmino","DEF",80,30],
    ["Josh Acheampong","DEF",79,34],
    ["Olutayo Subuloye","DEF",72,37],

    // Yarim himoyachilar
    ["Valentin Barco","MID",84,4],
    ["Cole Palmer","MID",93,10],
    ["Jordan Henderson","MID",82,14],
    ["Morgan Rogers","MID",87,17],
    ["Geovany Quenda","MID",82,23],
    ["Moises Caicedo","MID",90,25],
    ["Reggie Watson","MID",72,31],
    ["Mahdi Nicoll-Jazuli","MID",73,32],
    ["Romeo Lavia","MID",83,45],

    // Hujumchilar
    ["Pedro Neto","FWD",88,7],
    ["Joao Pedro","FWD",89,9],
    ["Jamie Gittens","FWD",85,11],
    ["Danny Welbeck","FWD",82,18],
    ["Emmanuel Emegha","FWD",84,22],
    ["Estevao Willian","FWD",86,41]
  ],
    "TOTTENHAM": [
    ["Antonin Kinsky","GK",84,31],
    ["Martin Dubravka","GK",82,39],
    ["Brandon Austin","GK",75,40],
    ["Luca Gunter","GK",70,46],

    ["Andy Robertson","DEF",87,3],
    ["Tosin Adarabioyo","DEF",83,4],
    ["Marcos Senesi","DEF",85,5],
    ["Jan Paul van Hecke","DEF",85,6],
    ["Destiny Udogie","DEF",87,13],
    ["Pedro Porro","DEF",88,23],
    ["Ben Davies","DEF",80,33],
    ["Micky van de Ven","DEF",90,37],

    ["Xavi Simons","MID",89,7],
    ["Conor Gallagher","MID",86,8],
    ["James Maddison","MID",88,10],
    ["Archie Gray","MID",83,14],
    ["Lucas Bergvall","MID",85,15],
    ["Sandro Tonali","MID",89,16],
    ["Mateus Fernandes","MID",84,18],
    ["Mohammed Kudus","MID",88,20],
    ["Dejan Kulusevski","MID",88,21],
    ["Mykhailo Mudryk","MID",83,27],
    ["Rodrigo Bentancur","MID",85,30],

    ["Richarlison","FWD",84,9],
    ["Mathys Tel","FWD",84,11],
    ["Savio","FWD",87,17],
    ["Dominic Solanke","FWD",87,19],
    ["Omar Marmoush","FWD",89,22],
    ["Wilson Odobert","FWD",83,28]
  ],
    "NEWCASTLE": [
    ["Nick Pope","GK",87,1],
    ["Lukas Hornicek","GK",80,21],
    ["Ewen Jaouen","GK",76,24],
    ["Mark Gillespie","GK",72,29],

    ["Tino Livramento","DEF",86,2],
    ["Lewis Hall","DEF",85,3],
    ["Sven Botman","DEF",87,4],
    ["Fabian Schar","DEF",86,5],
    ["Malick Thiaw","DEF",85,12],
    ["Dan Burn","DEF",83,33],
    ["Amar Dedic","DEF",82,37],
    ["Miodrag Pivas","DEF",75,48],

    ["Nico Gonzalez","MID",87,6],
    ["Joelinton","MID",86,7],
    ["Aladji Bamba","MID",77,8],
    ["Harvey Barnes","MID",86,11],
    ["Sean Steur","MID",77,14],
    ["Jacob Murphy","MID",83,23],
    ["Joe Willock","MID",83,28],
    ["Jacob Ramsey","MID",85,41],
    ["Lewis Miley","MID",82,67],

    ["Yoane Wissa","FWD",87,9],
    ["William Osula","FWD",81,10],
    ["Bazoumana Toure","FWD",82,17],
    ["Anthony Elanga","FWD",87,19],
    ["Matias Fernandez-Pardo","FWD",83,20],
    ["Kyran Thompson","FWD",72,44],
    ["Vakhtang Salia","FWD",77,49]
  ],
    "MANCHESTER UNITED": [
    ["Senne Lammens","GK",87,1],
    ["Karl Darlow","GK",80,12],
    ["Tom Heaton","GK",76,22],
    ["Dermot Mee","GK",70,45],

    ["Diogo Dalot","DEF",85,2],
    ["Noussair Mazraoui","DEF",85,3],
    ["Matthijs de Ligt","DEF",88,4],
    ["Harry Maguire","DEF",84,5],
    ["Lisandro Martinez","DEF",87,6],
    ["Patrick Dorgu","DEF",83,13],
    ["Leny Yoro","DEF",86,15],
    ["Luke Shaw","DEF",84,23],
    ["Ayden Heaven","DEF",78,26],
    ["Harry Amass","DEF",75,41],

    ["Mason Mount","MID",85,7],
    ["Bruno Fernandes","MID",92,8],
    ["Andrey Santos","MID",84,17],
    ["Youri Tielemans","MID",87,18],
    ["Carlos Baleba","MID",87,20],
    ["Manuel Ugarte","MID",84,25],
    ["Kobbie Mainoo","MID",87,37],
    ["Jack Fletcher","MID",74,38],
    ["Tyler Fletcher","MID",73,39],

    ["Marcus Rashford","FWD",88,9],
    ["Matheus Cunha","FWD",88,10],
    ["Joshua Zirkzee","FWD",84,11],
    ["Amad Diallo","FWD",87,16],
    ["Bryan Mbeumo","FWD",89,19],
    ["Benjamin Sesko","FWD",89,30],
    ["Shea Lacey","FWD",76,31]
  ],
    "REAL MADRID": [
    ["Thibaut Courtois","GK",92,1],
    ["Andriy Lunin","GK",86,13],
    ["Sergio Mestre","GK",75,26],
    ["Javi Navarro","GK",72,31],

    ["Raul Asencio","DEF",84,2],
    ["Eder Militao","DEF",88,3],
    ["Dean Huijsen","DEF",87,4],
    ["Trent Alexander-Arnold","DEF",89,12],
    ["Ibrahima Konate","DEF",88,16],
    ["Marc Cucurella","DEF",86,17],
    ["Alvaro Carreras","DEF",85,18],
    ["Antonio Rudiger","DEF",88,22],
    ["Denzel Dumfries","DEF",87,24],

    ["Jude Bellingham","MID",93,5],
    ["Eduardo Camavinga","MID",88,6],
    ["Federico Valverde","MID",92,8],
    ["Aurelien Tchouameni","MID",89,14],
    ["Arda Guler","MID",88,15],
    ["Bernardo Silva","MID",90,20],
    ["Thiago Pitarch","MID",77,27],

    ["Vinicius Junior","FWD",94,7],
    ["Endrick","FWD",86,9],
    ["Kylian Mbappe","FWD",96,10],
    ["Rodrygo","FWD",90,11],
    ["Carlos Espi","FWD",78,19],
    ["Brahim Diaz","FWD",87,21],
    ["Yan Diomande","FWD",82,25]
  ],
    "BARCELONA": [
    // Darvozabonlar
    ["Joan Garcia","GK",89,1],
    ["Wojciech Szczesny","GK",85,13],
    ["Dominik Livakovic","GK",83,25],

    // Himoyachilar
    ["Joao Cancelo","DEF",87,2],
    ["Alejandro Balde","DEF",87,3],
    ["Pau Cubarsi","DEF",88,5],
    ["Xavi Espart","DEF",76,12],
    ["Andreas Christensen","DEF",85,15],
    ["Gerard Martin","DEF",82,18],
    ["Jules Kounde","DEF",89,23],
    ["Eric Garcia","DEF",84,24],

    // Yarim himoyachilar
    ["Brian Farinas","MID",75,4],
    ["Gavi","MID",89,6],
    ["Fermin Lopez","MID",87,7],
    ["Pedri","MID",93,8],
    ["Rodri","MID",94,16],
    ["Dani Olmo","MID",89,20],
    ["Frenkie de Jong","MID",90,21],
    ["Marc Bernal","MID",83,22],

    // Hujumchilar
    ["Gabriel Jesus","FWD",88,9],
    ["Lamine Yamal","FWD",95,10],
    ["Raphinha","FWD",92,11],
    ["Karim Adeyemi","FWD",89,14],
    ["Anthony Gordon","FWD",88,17],
    ["Roony Bardghji","FWD",82,19],
    ["Jesse Bisiwu","FWD",73,27],
    ["Hamza Abdelkarim","FWD",76,29]
  ],
    "BAYERN MUNICH": [
    // Darvozabonlar
    ["Manuel Neuer","GK",91,1],
    ["Sven Ulreich","GK",80,26],
    ["Jonas Urbig","GK",84,40],

    // Himoyachilar
    ["Dayot Upamecano","DEF",90,2],
    ["Min-Jae Kim","DEF",88,3],
    ["Jonathan Tah","DEF",89,4],
    ["Nathaniel Brown","DEF",83,11],
    ["Alphonso Davies","DEF",90,19],
    ["Hiroki Ito","DEF",85,21],
    ["Sacha Boey","DEF",84,23],
    ["Konrad Laimer","DEF",87,27],
    ["Josip Stanisic","DEF",86,44],

    // Yarim himoyachilar
    ["Joshua Kimmich","MID",92,6],
    ["Tom Bischof","MID",84,8],
    ["Jamal Musiala","MID",94,10],
    ["Ismael Saibari","MID",84,34],
    ["Bara Sapoko Ndiaye","MID",75,39],
    ["Lennart Karl","MID",83,42],
    ["Aleksandar Pavlovic","MID",88,45],
    ["David Santos Daiber","MID",75,47],

    // Hujumchilar
    ["Serge Gnabry","FWD",87,7],
    ["Harry Kane","FWD",96,9],
    ["Luis Diaz","FWD",91,14],
    ["Michael Olise","FWD",93,17],
    ["Noah Codjo-Evora","FWD",75,36],
    ["Tim Binder","FWD",73,46],
    ["Maycon Cardozo","FWD",78,49]
  ],
    "ATLETICO MADRID": [
    // Darvozabonlar
    ["Juan Musso","GK",86,1],
    ["Jan Oblak","GK",92,13],
    ["Salvi Esquivel","GK",75,25],

    // Himoyachilar
    ["Marcos Llorente","DEF",87,14],
    ["David Hancko","DEF",87,17],
    ["Marc Pubill","DEF",83,18],
    ["Cristian Romero","DEF",89,21],
    ["Alejandro Grimaldo","DEF",89,22],
    ["Robin Le Normand","DEF",86,24],
    ["Dani Martinez","DEF",76,30],

    // Yarim himoyachilar
    ["Obed Vargas","MID",82,3],
    ["Rodrigo Mendoza","MID",82,4],
    ["Johnny Cardoso","MID",86,5],
    ["Koke","MID",85,6],
    ["Lee Kang-in","MID",87,7],
    ["Pablo Barrios","MID",88,8],
    ["Alex Baena","MID",89,10],
    ["Arnau Ortiz","MID",78,16],
    ["Giuliano Simeone","MID",85,20],
    ["Morten Hjulmand","MID",88,23],

    // Hujumchilar
    ["Alexander Sorloth","FWD",88,9],
    ["Ademola Lookman","FWD",89,11],
    ["Jonathan David","FWD",88,15],
    ["Julian Alvarez","FWD",93,19]
  ],
    "PSG": [
    // Darvozabonlar
    ["Alessandro Longoni","GK",76,16],
    ["Lucas Chevalier","GK",89,30],
    ["Matvey Safonov","GK",85,39],
    ["A. Mouak","GK",72,80],
    ["Arthur Bar","GK",70,90],

    // Himoyachilar
    ["Achraf Hakimi","DEF",92,2],
    ["Lucas Beraldo","DEF",84,4],
    ["Marquinhos","DEF",90,5],
    ["Illia Zabarnyi","DEF",87,6],
    ["Lucas Digne","DEF",85,12],
    ["Lucas Hernandez","DEF",87,21],
    ["Nuno Mendes","DEF",92,25],
    ["Willian Pacho","DEF",89,51],
    ["Axel Koukaba","DEF",73,52],

    // Yarim himoyachilar
    ["Fabian Ruiz","MID",89,8],
    ["Maghnes Akliouche","MID",87,11],
    ["Vitinha","MID",93,17],
    ["Senny Mayulu","MID",83,24],
    ["Dro Fernandez","MID",82,27],
    ["Warren Zaire-Emery","MID",91,33],
    ["Joao Neves","MID",92,87],

    // Hujumchilar
    ["Khvicha Kvaratskhelia","FWD",93,7],
    ["Ferran Torres","FWD",87,9],
    ["Ousmane Dembele","FWD",94,10],
    ["Desire Doue","FWD",91,14],
    ["Mika Godts","FWD",82,22],
    ["Quentin Ndjantou","FWD",76,47]
  ],
    "ASTON VILLA": [
    ["Zion Suzuki","GK",86,1],
    ["Marco Bizot","GK",80,40],
    ["James Wright","GK",72,42],

    ["Matty Cash","DEF",85,2],
    ["Victor Lindelof","DEF",83,3],
    ["Taylor Harwood-Bellis","DEF",82,4],
    ["Tyrone Mings","DEF",84,5],
    ["Matteo Ruggeri","DEF",85,13],
    ["Pau Torres","DEF",87,14],
    ["Ian Maatsen","DEF",86,22],
    ["Aaron Wan-Bissaka","DEF",85,29],
    ["Modou Keba Cisse","DEF",76,48],

    ["Ross Barkley","MID",82,6],
    ["John McGinn","MID",87,7],
    ["Boubacar Kamara","MID",88,8],
    ["Emiliano Buendia","MID",84,10],
    ["Amadou Onana","MID",87,24],
    ["Lamare Bogarde","MID",77,26],
    ["Leon Goretzka","MID",88,27],
    ["Joao Gomes","MID",86,35],
    ["Johan Manzambi","MID",80,44],
    ["George Hemmings","MID",72,53],

    ["Nicolas Jackson","FWD",87,11],
    ["Alejandro Garnacho","FWD",87,17],
    ["Tammy Abraham","FWD",83,18],
    ["Ibrahim Mbaye","FWD",78,19],
    ["Brian Madjo","FWD",75,39],
    ["Alysson","FWD",79,47]
  ],
    "ATHLETIC BILBAO": [
    ["Unai Simon","GK",89,1],
    ["Alex Padilla","GK",77,13],

    ["Dani Vivian","DEF",87,3],
    ["Aitor Paredes","DEF",83,4],
    ["Yeray Alvarez","DEF",82,5],
    ["Jesus Areso","DEF",83,12],
    ["Aymeric Laporte","DEF",88,14],
    ["Hugo Rincon","DEF",77,15],
    ["Yuri Berchiche","DEF",84,17],
    ["Johaneko Louis-Jean","DEF",75,31],
    ["Unai Egiluz","DEF",76,0],

    ["Benat Prados","MID",84,6],
    ["Oihan Sancet","MID",88,8],
    ["Inigo Ruiz de Galarreta","MID",84,16],
    ["Mikel Jauregizar","MID",85,18],
    ["Alejandro Rego","MID",77,20],
    ["Benat Gerenabarrena","MID",76,24],
    ["Peio Canales","MID",78,28],
    ["Selton Sanchez","MID",75,44],

    ["Alex Berenguer","FWD",85,7],
    ["Inaki Williams","FWD",88,9],
    ["Nico Williams","FWD",92,10],
    ["Gorka Guruzeta","FWD",85,11],
    ["Maroan Sannadi","FWD",80,21],
    ["Nico Serrano","FWD",79,22],
    ["Robert Navarro","FWD",81,23],
    ["Alvaro Djalo","FWD",82,25],
    ["Christian Imga","FWD",73,33],
    ["Jesus Vizcay","FWD",72,34],
    ["Aritz Conde","FWD",72,35]
  ],
    "EVERTON": [
    ["Jordan Pickford","GK",89,1],
    ["Mark Travers","GK",80,12],
    ["Tom King","GK",72,31],

    ["Ainsley Maitland-Niles","DEF",82,2],
    ["Jarrad Branthwaite","DEF",87,4],
    ["Michael Keane","DEF",82,5],
    ["James Tarkowski","DEF",85,6],
    ["Jake O'Brien","DEF",83,15],
    ["Vitalii Mykolenko","DEF",84,16],

    ["Kiernan Dewsbury-Hall","MID",86,8],
    ["Jack Grealish","MID",88,10],
    ["Christian Norgaard","MID",85,23],
    ["Charly Alcaraz","MID",83,24],
    ["Hayden Hackney","MID",82,30],
    ["Merlin Rohl","MID",82,34],
    ["James Garner","MID",85,37],
    ["Harrison Armstrong","MID",78,45],

    ["Thierno Barry","FWD",85,11],
    ["Tyrique George","FWD",81,19],
    ["Tyler Dibling","FWD",84,20],
    ["Brennan Johnson","FWD",86,22],
    ["Braiden Graham","FWD",74,58]
  ],
    "REAL BETIS": [
    ["Alvaro Valles","GK",85,1],
    ["Diego Conde","GK",81,13],
    ["Yan","GK",72,30],
    ["Manu Gonzalez","GK",73,31],

    ["Hector Bellerin","DEF",82,2],
    ["Diego Llorente","DEF",84,3],
    ["Natan","DEF",84,4],
    ["Marc Bartra","DEF",83,5],
    ["Fran Garcia","DEF",85,11],
    ["Valentin Gomez","DEF",82,16],
    ["Junior Firpo","DEF",83,23],

    ["Facundo Bernal","MID",82,6],
    ["Pablo Fornals","MID",86,8],
    ["Angel Ortiz","MID",77,12],
    ["Iker Losada","MID",80,14],
    ["Alvaro Fidalgo","MID",85,15],
    ["Rodrigo Riquelme","MID",85,17],
    ["Nelson Deossa","MID",84,18],
    ["Giovani Lo Celso","MID",88,20],
    ["Marc Roca","MID",84,21],
    ["Isco","MID",90,22],
    ["Dani Ceballos","MID",87,25],

    ["Antony","FWD",88,7],
    ["Cucho Hernandez","FWD",86,9],
    ["Abde Ezzalzouli","FWD",87,10],
    ["Troy Parrott","FWD",83,19],
    ["Aitor Ruibal","FWD",84,24],
    ["Jose Antonio Morante","FWD",74,27],
    ["Rodrigo Marina","FWD",73,29]
  ],
    "FULHAM": [
    ["Bernd Leno","GK",87,1],
    ["Benjamin Lecomte","GK",80,23],
    ["Alex Borto","GK",73,36],
    ["Kenny Tete","DEF",83,2],
    ["Calvin Bassey","DEF",85,3],
    ["Jorge Cuenca","DEF",82,4],
    ["Joachim Andersen","DEF",86,5],
    ["Timothy Castagne","DEF",82,21],
    ["David Affengruber","DEF",82,22],
    ["Antonee Robinson","DEF",87,33],
    ["Harrison Reed","MID",82,6],
    ["Cesar Palacios","MID",80,8],
    ["Tom Cairney","MID",82,10],
    ["Oscar Bobb","MID",85,14],
    ["Hugo Larsson","MID",86,15],
    ["Sander Berge","MID",85,16],
    ["Shea Charles","MID",80,19],
    ["Manuel Angel","MID",79,20],
    ["Josh King","MID",78,24],
    ["Ryan Sessegnon","MID",83,30],
    ["Emile Smith Rowe","MID",85,32],
    ["Gonzalo Garcia","FWD",84,7],
    ["Rodrigo Muniz","FWD",84,9],
    ["Kevin","FWD",85,11],
    ["Alex Iwobi","FWD",86,17],
    ["Jonah Kusi-Asare","FWD",80,18]
  ],
    "BRIGHTON": [
    ["Bart Verbruggen","GK",87,1],
    ["Jason Steele","GK",78,23],
    ["Tom McGill","GK",74,38],
    ["Jaouen Hadjam","DEF",82,3],
    ["Pascal Struijk","DEF",85,4],
    ["Lewis Dunk","DEF",86,5],
    ["Costinha","DEF",81,20],
    ["Olivier Boscagli","DEF",84,21],
    ["Ferdi Kadioglu","DEF",86,24],
    ["Maxim De Cuyper","DEF",84,29],
    ["Michael Svoboda","DEF",81,30],
    ["Luka Vuskovic","DEF",84,44],
    ["Kaoru Mitoma","MID",89,7],
    ["Jack Hinshelwood","MID",82,8],
    ["Pascal Gross","MID",85,13],
    ["Chema Andres","MID",81,14],
    ["Diego Gomez","MID",83,25],
    ["Yasin Ayari","MID",84,26],
    ["Mats Wieffer","MID",85,27],
    ["Matt O'Riley","MID",85,33],
    ["Malick Yalcouye","MID",79,35],
    ["Stefanos Tzimas","FWD",84,9],
    ["Georginio Rutter","FWD",87,10],
    ["Yankuba Minteh","FWD",86,11],
    ["Promise David","FWD",83,12],
    ["Ibrahim Osman","FWD",81,15],
    ["Charalampos Kostoulas","FWD",83,19],
    ["Evan Ferguson","FWD",85,28]
  ],
    "BRENTFORD": [
    // Darvozabonlar
    ["Caoimhin Kelleher","GK",86,1],
    ["Hakon Valdimarsson","GK",79,12],
    ["Ellery Balcombe","GK",73,31],

    // Himoyachilar
    ["Aaron Hickey","DEF",84,2],
    ["Rico Henry","DEF",84,3],
    ["Sepp van den Berg","DEF",85,4],
    ["Kristoffer Ajer","DEF",84,20],
    ["Nathan Collins","DEF",86,22],
    ["Malick Diouf","DEF",83,25],
    ["Michael Kayode","DEF",82,33],
    ["Kim Ji-Soo","DEF",78,36],
    ["Jannik Schuster","DEF",77,44],
    ["Benjamin Fredrick","DEF",76,48],

    // Yarim himoyachilar
    ["Yehor Yarmoliuk","MID",83,6],
    ["Mathias Jensen","MID",84,8],
    ["Josh Dasilva","MID",82,10],
    ["Fabio Carvalho","MID",85,14],
    ["Antoni Milambo","MID",83,17],
    ["Mamadou Sangare","MID",84,18],
    ["Mikkel Damsgaard","MID",86,24],
    ["Vitaly Janelt","MID",84,27],

    // Hujumchilar
    ["Kevin Schade","FWD",86,7],
    ["Igor Thiago","FWD",87,9],
    ["Dango Ouattara","FWD",85,11],
    ["Callum Wilson","FWD",84,13],
    ["Jaidon Anthony","FWD",81,19],
    ["Keane Lewis-Potter","FWD",83,23],
    ["Gustavo Nunes","FWD",80,39],
    ["Kaye Furo","FWD",77,47]
  ],
    "CELTA VIGO": [
    // Darvozabonlar
    ["Altay Bayindir","GK",84,1],
    ["Andrei Radu","GK",82,13],
    ["Ivan Villar","GK",78,25],

    // Himoyachilar
    ["Carl Starfelt","DEF",84,2],
    ["Marcos Alonso","DEF",85,3],
    ["Abdoulaye Faye","DEF",80,4],
    ["Sergio Carreira","DEF",82,5],
    ["Alvaro Nunez","DEF",81,15],
    ["Javi Rueda","DEF",80,17],
    ["Yoel Lago","DEF",78,18],
    ["Javi Rodriguez","DEF",81,20],
    ["Sebastian Caceres","DEF",84,21],
    ["Javi Galan","DEF",83,22],

    // Yarim himoyachilar
    ["Ilaix Moriba","MID",84,6],
    ["Miguel Roman","MID",82,8],
    ["Aleix Febas","MID",83,14],
    ["Andres Antanon","MID",76,28],
    ["Sergio Bajcetic","MID",80,29],

    // Hujumchilar
    ["Borja Iglesias","FWD",86,7],
    ["Ferran Jutgla","FWD",84,9],
    ["Iago Aspas","FWD",88,10],
    ["Pablo Duran","FWD",82,11],
    ["Hugo Gonzalez","FWD",80,16],
    ["Williot Swedberg","FWD",84,19],
    ["Hugo Alvarez","FWD",83,23],
    ["Couhaib Driouech","FWD",82,24],
    ["Jones El-Abdellaoui","FWD",79,39]
  ],
    "BOURNEMOUTH": [
    ["Djordje Petrovic","GK",87,1],
    ["Fraser Forster","GK",79,17],
    ["Michele Di Gregorio","GK",86,20],
    ["Julián Araujo","DEF",83,2],
    ["Adrien Truffert","DEF",84,3],
    ["James Hill","DEF",80,5],
    ["Julio Soler","DEF",82,6],
    ["António Silva","DEF",87,14],
    ["Adam Smith","DEF",79,15],
    ["Bafodé Diakité","DEF",85,18],
    ["Max Aarons","DEF",81,28],
    ["Veljko Milosavljevic","DEF",80,44],
    ["Lewis Cook","MID",84,4],
    ["David Brooks","MID",84,7],
    ["Alex Scott","MID",87,8],
    ["Ryan Christie","MID",84,10],
    ["Tyler Adams","MID",87,12],
    ["Marcus Tavernier","MID",85,16],
    ["Juanlu Sánchez","MID",83,24],
    ["Alex Tóth","MID",82,27],
    ["Evanilson","FWD",88,9],
    ["Ben Gannon-Doak","FWD",83,11],
    ["Justin Kluivert","FWD",87,19],
    ["Amine Adli","FWD",85,21],
    ["Junior Kroupi","FWD",84,22],
    ["Daniel Jebbison","FWD",79,29],
    ["Álvaro Rodríguez","FWD",83,30],
    ["Rayan","FWD",85,37]
  ],
    "GIRONA": [
    ["Sergi Puig","GK",78,1],
    ["Paulo Gazzaniga","GK",84,13],
    ["Vladyslav Krapyvtsov","GK",77,25],

    ["Abdul Mumin","DEF",83,2],
    ["Alejandro Francés","DEF",82,16],
    ["David López","DEF",82,5],
    ["Álex Moreno","DEF",84,11],
    ["Pau Boñar","DEF",76,4],
    ["Landim","DEF",74,33],

    ["Donny van de Beek","MID",84,6],
    ["Fran Beltrán","MID",84,8],
    ["Morante","MID",77,14],
    ["Izan","MID",75,24],
    ["Unai","MID",75,30],

    ["Cristhian Stuani","FWD",83,7],
    ["Abel Ruiz","FWD",83,9],
    ["Portu","FWD",82,10],
    ["Pyshchur","FWD",76,15],
    ["Bryan Gil","FWD",85,17],
    ["Viktor Tsygankov","FWD",87,19],
    ["Jastin","FWD",78,21],
    ["Yaser Asprilla","FWD",85,22],
    ["Carles Pérez","FWD",83,23]
  ],
    "CRYSTAL PALACE": [
    // Darvozabonlar
    ["Dean Henderson","GK",88,1],
    ["Remi Matthews","GK",76,31],
    ["Walter Benitez","GK",84,44],

    // Himoyachilar
    ["Tyrick Mitchell","DEF",85,3],
    ["Chadi Riad","DEF",83,4],
    ["Axel Disasi","DEF",85,5],
    ["Jaydee Canvot","DEF",79,6],
    ["Takehiro Tomiyasu","DEF",85,17],
    ["Honest Ahanor","DEF",80,21],
    ["Anan Khalaili","DEF",82,25],
    ["Chris Richards","DEF",85,26],
    ["Oscar Mingueza","DEF",85,30],
    ["Ben Chilwell","DEF",84,33],

    // Yarim himoyachilar
    ["Jefferson Lerma","MID",85,8],
    ["Yeremy Pino","MID",87,10],
    ["Daichi Kamada","MID",85,18],
    ["Will Hughes","MID",82,19],
    ["Adam Wharton","MID",89,20],
    ["Quinten Timber","MID",86,23],
    ["Dario Osorio","MID",83,24],
    ["Cheick Doucoure","MID",85,28],

    // Hujumchilar
    ["Ismaila Sarr","FWD",88,7],
    ["Eddie Nketiah","FWD",84,9],
    ["Dwight McNeil","FWD",85,11],
    ["Zavier Gozo","FWD",78,12],
    ["Jean-Philippe Mateta","FWD",89,14],
    ["Jorgen Strand Larsen","FWD",87,22],
    ["Evann Guessand","FWD",85,29],
    ["Matheus Franca","FWD",82,27]
  ],
    "GETAFE": [
    // Darvozabonlar
    ["Jiri Letacek","GK",82,1],
    ["David Soria","GK",86,13],

    // Himoyachilar
    ["Dj ene","DEF",84,2],
    ["Davinchi","DEF",77,3],
    ["Saba Sazonov","DEF",81,4],
    ["Abdel Abqar","DEF",83,5],
    ["Dani Carvajal","DEF",88,14],
    ["Sebastian Boselli","DEF",80,15],
    ["Kiko Femenia","DEF",82,17],
    ["Andres Garcia","DEF",82,21],
    ["Johan Mojica","DEF",84,22],
    ["Zaid Romero","DEF",82,24],
    ["Jean Ives Valou","DEF",76,26],

    // Yarim himoyachilar
    ["Mario Martin","MID",83,6],
    ["Nemanja Gudelj","MID",85,8],
    ["Ramon Terrats","MID",82,11],
    ["Francho Serrano","MID",83,16],
    ["Christantus Uche","MID",84,18],
    ["Orel Mangala","MID",85,23],
    ["Alberto Risco","MID",79,28],

    // Hujumchilar
    ["Juanmi","FWD",83,7],
    ["Borja Mayoral","FWD",86,9],
    ["Martin Satriano","FWD",83,10],
    ["Enes Unal","FWD",85,19],
    ["Ivan Azon","FWD",82,20]
  ],
    "COVENTRY CITY": [
    // Darvozabonlar
    ["Ben Wilson","GK",80,13],
    ["Carl Rushworth","GK",83,19],
    ["Dan Bentley","GK",78,25],

    // Himoyachilar
    ["Ethan Pinnock","DEF",84,2],
    ["Jay Dasilva","DEF",81,3],
    ["Bobby Thomas","DEF",82,4],
    ["Stephen Mfuni","DEF",76,12],
    ["Kaine Kesler-Hayden","DEF",81,20],
    ["Jake Bidwell","DEF",79,21],
    ["Joel Latibeaudiere","DEF",82,22],
    ["Aurele Amenda","DEF",83,24],
    ["Luke Woolfenden","DEF",80,26],
    ["Milan van Ewijk","DEF",85,27],

    // Yarim himoyachilar
    ["Jack Rudoni","MID",84,5],
    ["Matt Grimes","MID",84,6],
    ["Tatsuhiro Sakamoto","MID",83,7],
    ["Caleb Yirenkyi","MID",79,8],
    ["Ephron Mason-Clark","MID",83,10],
    ["Frank Onyeka","MID",85,16],
    ["Josh Eccles","MID",81,28],
    ["Victor Torp","MID",84,29],
    ["Gustavo Hamer","MID",87,38],

    // Hujumchilar
    ["Ellis Simms","FWD",84,9],
    ["Haji Wright","FWD",85,11],
    ["Taiwo Awoniyi","FWD",85,14],
    ["Loum Tchaouna","FWD",83,17],
    ["Brandon Thomas-Asante","FWD",82,23],
    ["Yann Gboho","FWD",84,34],
    ["Sidiki Cherif","FWD",79,49]
  ],
    "DEPORTIVO ALAVES": [
    // Darvozabonlar
    ["Antonio Sivera","GK",85,1],
    ["A. Rodriguez","GK",80,13],
    ["G. Swiderski","GK",76,31],
    ["Ruben Montero","GK",74,33],

    // Himoyachilar
    ["Nicolas Valentini","DEF",82,2],
    ["Youssef Enriquez","DEF",79,3],
    ["Facundo Garces","DEF",83,5],
    ["Angel Perez","DEF",80,7],
    ["Nahuel Tenaglia","DEF",84,14],
    ["Ville Koski","DEF",79,16],
    ["Jonny Otto","DEF",83,17],
    ["Mamadou Diarra","DEF",80,24],
    ["Xanet Olaiz","DEF",76,27],
    ["Carlos Ballestero","DEF",77,30],
    ["Ibon Martinez","DEF",76,32],

    // Yarim himoyachilar
    ["Denis Suarez","MID",84,4],
    ["Ander Guevara","MID",83,6],
    ["Antonio Blanco","MID",85,8],
    ["Carles Alena","MID",85,10],
    ["Mikel Rodriguez","MID",79,18],
    ["Pablo Ibanez","MID",81,19],
    ["Carlos Protesoni","MID",82,23],
    ["Selu Diallo","MID",79,24],

    // Hujumchilar
    ["Mariano Diaz","FWD",81,9],
    ["Toni Martinez","FWD",84,11],
    ["Hugo Novoa","FWD",80,12],
    ["Lucas Boye","FWD",84,15],
    ["Aitor Manas","FWD",78,20],
    ["Abderrahmane Rebbach","FWD",82,21],
    ["Miguel Rodriguez","FWD",82,22],
    ["Izei Hernandez","FWD",76,29]
  ],
    "LEEDS UNITED": [
    // Darvozabonlar
    ["James Trafford","GK",88,1],
    ["Michael Zetterer","GK",82,16],
    ["Alex Cairns","GK",75,21],
    ["Rory Mahady","GK",72,48],

    // Himoyachilar
    ["Jayden Bogle","DEF",84,2],
    ["Gabriel Gudmundsson","DEF",83,3],
    ["Tarik Muharemovic","DEF",84,5],
    ["Joe Rodon","DEF",85,6],
    ["Jaka Bijol","DEF",86,15],
    ["James Justin","DEF",84,24],
    ["Melvin Bard","DEF",83,26],
    ["Nico Elvedi","DEF",86,30],
    ["Alfie Cresswell","DEF",75,50],
    ["Jayden Lienou","DEF",73,65],

    // Yarim himoyachilar
    ["Ethan Ampadu","MID",87,4],
    ["Sean Longstaff","MID",85,8],
    ["Anton Stach","MID",85,18],
    ["Ao Tanaka","MID",85,22],
    ["Ilia Gruev","MID",83,44],
    ["Rhys Chadwick","MID",75,47],
    ["Callum Mills","MID",73,72],

    // Hujumchilar
    ["Daniel James","FWD",86,7],
    ["Dominic Calvert-Lewin","FWD",86,9],
    ["Harry Wilson","FWD",87,10],
    ["Brenden Aaronson","FWD",84,11],
    ["Lukas Nmecha","FWD",84,14],
    ["Noah Okafor","FWD",86,19],
    ["Jean-Matteo Bahoya","FWD",83,23]
  ],
    "OSASUNA": [
    // Darvozabonlar
    ["Sergio Herrera","GK",86,1],
    ["Aitor Fernandez","GK",80,13],
    ["Rafa Fernandez","GK",74,31],

    // Himoyachilar
    ["Jorge Herrando","DEF",82,5],
    ["Diego Rico","DEF",83,15],
    ["Valentin Rosier","DEF",84,19],
    ["Enzo Boyomo","DEF",85,22],
    ["Alejandro Catena","DEF",84,24],
    ["Inigo Arguibide","DEF",77,27],
    ["Unai Santos","DEF",75,35],
    ["Rockson Yeboah","DEF",78,48],

    // Yarim himoyachilar
    ["Lucas Torro","MID",85,6],
    ["Jon Moncayola","MID",85,7],
    ["Iker Munoz","MID",83,8],
    ["Romain Del Castillo","MID",84,20],
    ["Mauro Echegoyen","MID",77,26],
    ["Asier Osambela","MID",78,29],
    ["Moi Gomez","MID",83,16],

    // Hujumchilar
    ["Aimar Oroz","FWD",87,10],
    ["Kike Barja","FWD",82,11],
    ["Ruben Garcia","FWD",85,14],
    ["Ante Budimir","FWD",88,17],
    ["Raul Moro","FWD",84,18],
    ["Jonathan Dubasin","FWD",82,21],
    ["Raul Garcia","FWD",84,9]
  ],
    "BURNLEY": [
    // Darvozabonlar
    ["Max Weiss","GK",84,1],
    ["Ben Amos","GK",75,13],
    ["Gregoire Coudert","GK",78,37],

    // Himoyachilar
    ["Kyle Walker","DEF",86,2],
    ["Max Alleyne","DEF",80,3],
    ["Bashir Humphreys","DEF",81,6],
    ["Connor Roberts","DEF",81,14],
    ["Anel Ahmedhodzic","DEF",84,15],
    ["Hjalmar Ekdal","DEF",82,18],
    ["Shurandy Sambo","DEF",78,20],
    ["Oliver Sonne","DEF",81,22],
    ["Lucas Pires","DEF",82,23],
    ["Igor Julio","DEF",83,44],

    // Yarim himoyachilar
    ["Reo Hatate","MID",86,5],
    ["Ugo Raghouber","MID",80,8],
    ["Aaron Ramsey","MID",82,21],
    ["Josh Cullen","MID",83,24],
    ["Hannibal Mejbri","MID",82,28],
    ["Josh Laurent","MID",81,29],
    ["Mike Tresor","MID",82,31],

    // Hujumchilar
    ["Jacob Bruun Larsen","FWD",83,7],
    ["Jamie Vardy","FWD",85,9],
    ["Marcus Edwards","FWD",84,10],
    ["Zeki Amdouni","FWD",84,11],
    ["Dastan Satpayev","FWD",78,12],
    ["Andreas Hountondji","FWD",80,17],
    ["Largie Ramazani","FWD",83,19],
    ["Armando Broja","FWD",82,27],
    ["Lluc Castell","FWD",76,30],
    ["Jaydon Banel","FWD",78,34],
    ["Ashley Barnes","FWD",76,35],
    ["Michael Obafemi","FWD",78,45],
    ["Enock Agyei","FWD",76,48]
  ],
    "MALLORCA": [
    // Darvozabonlar
    ["Arnau Tenas","GK",84,1],
    ["Lucas Bergstrom","GK",78,13],
    ["Ivan Cuellar","GK",75,25],

    // Himoyachilar
    ["Toni Lato","DEF",82,3],
    ["David Lopez","DEF",81,4],
    ["Alberto Moreno","DEF",82,5],
    ["John Chetauya Donald","DEF",78,15],
    ["Arnau Puigmal","DEF",80,17],
    ["Antonio Raillo","DEF",85,21],
    ["Aboubaka Soumahoro","DEF",79,22],
    ["Martin Valjent","DEF",84,24],
    ["Miguel Calatayud","DEF",74,34],

    // Yarim himoyachilar
    ["Guillermo Fernandez","MID",77,2],
    ["Antonio Sanchez","MID",82,6],
    ["Alex Sala","MID",80,7],
    ["Manu Morlanes","MID",83,8],
    ["Sergi Darder","MID",86,10],
    ["Pablo Torre","MID",85,20],
    ["Jan Salas","MID",78,28],

    // Hujumchilar
    ["Abdon Prats","FWD",80,9],
    ["Zito Luvumbo","FWD",83,11],
    ["Dani Luna","FWD",79,14],
    ["Adam Buksa","FWD",84,16],
    ["Adrian Fuentes","FWD",79,18],
    ["Josep Cerda","FWD",80,19],
    ["Antoniu Roca","FWD",79,23],
    ["Justin Kalumba","FWD",80,30],
    ["Adrian Liso","FWD",81,33]
  ],
    "SUNDERLAND": [
    // Darvozabonlar
    ["Simon Moore","GK",78,21],
    ["Robin Roefs","GK",85,22],
    ["Melker Ellborg","GK",76,31],
    ["Joe Cowan","GK",70,60],

    // Himoyachilar
    ["Kevin Danso","DEF",85,4],
    ["Dan Ballard","DEF",83,5],
    ["Dayann Methalie","DEF",79,6],
    ["Thomas Meunier","DEF",83,12],
    ["Omar Alderete","DEF",84,15],
    ["Reinildo Mandava","DEF",82,17],
    ["Nordi Mukiele","DEF",85,20],
    ["Trai Hume","DEF",83,32],
    ["Jenson Jones","DEF",74,48],

    // Yarim himoyachilar
    ["Alan Browne","MID",82,8],
    ["Chris Rigg","MID",84,11],
    ["Luke O'Nien","MID",80,13],
    ["Habib Diarra","MID",85,19],
    ["Noah Sadiki","MID",85,27],
    ["Enzo Le Fee","MID",86,28],
    ["Jules Ahoka","MID",76,29],
    ["Granit Xhaka","MID",88,34],
    ["Jack Whittaker","MID",74,40],
    ["Archie Lightfoot","MID",72,59],
    ["Tom Proctor","MID",73,77],

    // Hujumchilar
    ["Chemsdine Talbi","FWD",84,7],
    ["Brian Brobbey","FWD",85,9],
    ["Nilson Angulo","FWD",82,10],
    ["Romaine Mundle","FWD",80,14],
    ["Wilson Isidor","FWD",84,18],
    ["Jocelin Ta Bi","FWD",78,37],
    ["Malick Fofana","FWD",85,39],
    ["Trey Samuel-Ogunsuyi","FWD",75,47],
    ["Felix Scott","FWD",72,49],
    ["Juan Angulo","FWD",76,50],
    ["Tymur Tutierov","FWD",77,57]
  ],
    "VILLARREAL": [
    // Darvozabonlar
    ["Luiz Junior","GK",86,1],
    ["Ruben Gomez","GK",77,13],
    ["Peter Gulacsi","GK",86,25],
    ["Yevhen Kinareikin","GK",76,35],

    // Himoyachilar
    ["Logan Costa","DEF",84,2],
    ["Alex Freeman","DEF",82,3],
    ["Pau Navarro","DEF",82,6],
    ["Juan Foyth","DEF",85,8],
    ["Renato Veiga","DEF",85,12],
    ["Santiago Mouriño","DEF",83,15],
    ["Carlos Romero","DEF",84,20],
    ["Sergi Cardona","DEF",84,23],
    ["Willy Kambwala","DEF",81,4],

    // Yarim himoyachilar
    ["Alassane Diatta","MID",77,5],
    ["Alberto Moleiro","MID",87,10],
    ["Santi Comesana","MID",85,14],
    ["Carlos Macia","MID",76,16],
    ["Pape Gueye","MID",86,18],
    ["Nicolas Saliba","MID",80,24],
    ["Cheikh Thiam","MID",77,30],
    ["Mauro Roca","MID",73,37],
    ["Sergio Barrera","MID",74,38],

    // Hujumchilar
    ["Gerard Moreno","FWD",88,7],
    ["Georges Mikautadze","FWD",87,9],
    ["Ilias Akhomach","FWD",84,11],
    ["Tajon Buchanan","FWD",85,17],
    ["Nicolas Pepe","FWD",85,19],
    ["Tani Oluwaseyi","FWD",84,21],
    ["Ayoze Perez","FWD",87,22],
    ["Nizar El Jmili","FWD",77,27],
    ["Joselillo Gaitan","FWD",74,28],
    ["Albert Garcia","FWD",75,29]
  ],
    "NOTTINGHAM FOREST": [
    ["John Victor","GK",84,12],
    ["Matz Sels","GK",86,26],
    ["Steven Benda","GK",78,33],

    ["Ousmane Diomande","DEF",86,2],
    ["Neco Williams","DEF",83,3],
    ["Murillo","DEF",87,5],
    ["Jair Cunha","DEF",82,23],
    ["Luca Netz","DEF",82,25],
    ["Daniel Munoz","DEF",85,27],
    ["Nikola Milenkovic","DEF",86,31],
    ["Ola Aina","DEF",84,34],
    ["Nicolo Savona","DEF",82,37],

    ["Ibrahim Sangare","MID",84,6],
    ["Nicolas Dominguez","MID",83,8],
    ["Morgan Gibbs-White","MID",88,10],
    ["Xaver Schlager","MID",85,21],
    ["Ryan Yates","MID",82,22],
    ["James McAtee","MID",84,24],

    ["Callum Hudson-Odoi","FWD",85,7],
    ["Chris Wood","FWD",85,9],
    ["Igor Jesus","FWD",84,11],
    ["Dan Ndoye","FWD",85,14],
    ["Arnaud Kalimuendo","FWD",84,15],
    ["Liam Delap","FWD",86,19]
  ],
    "SEVILLA": [
    ["Odysseas Vlachodimos","GK",85,1],
    ["Fran Gonzalez","GK",78,13],
    ["Rafa Romero","GK",75,33],

    ["Juan Iglesias","DEF",82,2],
    ["Julio Diaz","DEF",78,3],
    ["Kike Salas","DEF",83,4],
    ["Andres Castrin","DEF",80,5],
    ["Abdoulaye Sangante","DEF",82,12],
    ["Fabio Cardoso","DEF",82,15],
    ["Gabriel Suazo","DEF",83,17],
    ["Jose Angel Carmona","DEF",84,22],
    ["Marcao","DEF",82,23],

    ["Lucien Agoume","MID",85,6],
    ["Giorgi Kochorashvili","MID",83,8],
    ["Ruben Vargas","MID",85,11],
    ["Manu Bueno","MID",80,14],
    ["Jon Guridi","MID",82,18],
    ["Yvan Fofana","MID",83,24],

    ["Alfon Gonzalez","FWD",82,7],
    ["Robbie Ure","FWD",80,9],
    ["Peque Fernandez","FWD",82,10],
    ["Isaac Romero","FWD",84,16],
    ["Luka Stassin","FWD",85,19],
    ["Felix Correia","FWD",84,20],
    ["Chidera Ejuke","FWD",83,21],
    ["Miguel Sierra","FWD",78,30]
  ],
    "WOLVERHAMPTON WANDERERS": [
    // Darvozabonlar
    ["Jose Sa","GK",86,1],
    ["Joao Virginia","GK",78,13],
    ["John Ruddy","GK",74,26],

    // Himoyachilar
    ["Kieran Trippier","DEF",85,2],
    ["Hugo Bueno","DEF",82,3],
    ["Yerson Mosquera","DEF",84,15],
    ["Toti","DEF",83,24],
    ["Ghislain Konan","DEF",80,33],
    ["Nasser Djiga","DEF",81,34],
    ["Ladislav Krejci","DEF",85,37],
    ["Jackson Tchatchoua","DEF",83,38],

    // Yarim himoyachilar
    ["Marshall Munetsi","MID",83,5],
    ["Andre","MID",85,7],
    ["Jordan James","MID",82,8],
    ["Boubacar Traore","MID",81,12],
    ["Tommy Doyle","MID",83,20],
    ["Jean-Ricner Bellegarde","MID",84,27],
    ["Fer Lopez","MID",82,28],

    // Hujumchilar
    ["Raul Jimenez","FWD",84,9],
    ["Adam Armstrong","FWD",85,10],
    ["Bertrand Traore","FWD",82,11],
    ["Sean Neave","FWD",76,14],
    ["Rafiki Said","FWD",81,19],
    ["Rodrigo Gomes","FWD",83,21],
    ["Tawanda Chirewa","FWD",77,23],
    ["Enso Gonzalez","FWD",78,30],
    ["Mateus Mane","FWD",80,36]
  ],
    "REAL SOCIEDAD": [
    // Darvozabonlar
    ["Alex Remiro","GK",88,1],
    ["Unai Marrero","GK",81,13],

    // Himoyachilar
    ["Jon Aramburu","DEF",85,2],
    ["Aihen Munoz","DEF",82,3],
    ["Igor Zubeldia","DEF",85,5],
    ["Jon Martin","DEF",84,6],
    ["Jon Pacheco","DEF",83,16],
    ["Sergio Gomez","DEF",85,17],
    ["Mamadou Sarr","DEF",84,19],
    ["Alvaro Odriozola","DEF",81,20],
    ["Hector Fort","DEF",83,22],

    // Yarim himoyachilar
    ["Jon Gorrotxategi","MID",84,4],
    ["Benat Turrientes","MID",84,8],
    ["Pablo Marin","MID",82,15],
    ["Carlos Soler","MID",86,18],
    ["Yangel Herrera","MID",85,21],
    ["Arsen Zakharyan","MID",84,23],
    ["Luka Sucic","MID",86,24],

    // Hujumchilar
    ["Ander Barrenetxea","FWD",85,7],
    ["Mikel Oyarzabal","FWD",89,10],
    ["Takefusa Kubo","FWD",89,14],
    ["Orri Oskarsson","FWD",85,9],
    ["Goncalo Guedes","FWD",86,11],
    ["Job Ochieng","FWD",79,12]
  ],
    "FULHAM": [
    // Darvozabonlar
    ["Bernd Leno","GK",86,1],
    ["Benjamin Lecomte","GK",81,23],
    ["Alex Borto","GK",75,36],

    // Himoyachilar
    ["Kenny Tete","DEF",83,2],
    ["Calvin Bassey","DEF",85,3],
    ["Jorge Cuenca","DEF",82,4],
    ["Joachim Andersen","DEF",86,5],
    ["Timothy Castagne","DEF",83,21],
    ["David Affengruber","DEF",82,22],
    ["Antonee Robinson","DEF",87,33],

    // Yarim himoyachilar
    ["Harrison Reed","MID",82,6],
    ["Cesar Palacios","MID",81,8],
    ["Tom Cairney","MID",83,10],
    ["Oscar Bobb","MID",85,14],
    ["Hugo Larsson","MID",86,15],
    ["Sander Berge","MID",85,16],
    ["Shea Charles","MID",81,19],
    ["Manuel Angel","MID",80,20],
    ["Josh King","MID",80,24],
    ["Ryan Sessegnon","MID",83,30],
    ["Emile Smith Rowe","MID",85,32],

    // Hujumchilar
    ["Gonzalo Garcia","FWD",85,7],
    ["Rodrigo Muniz","FWD",84,9],
    ["Kevin","FWD",84,11],
    ["Alex Iwobi","FWD",86,17],
    ["Jonah Kusi-Asare","FWD",80,18]
  ],
    "VALENCIA": [
    // Darvozabonlar
    ["Stole Dimitrievski","GK",84,1],
    ["Cristian Rivero","GK",78,13],
    ["Kayne van Oevelen","GK",76,25],

    // Himoyachilar
    ["Jose Copete","DEF",83,3],
    ["Mouctar Diakhaby","DEF",84,4],
    ["Cesar Tarrega","DEF",83,5],
    ["Justin de Haas","DEF",82,12],
    ["Jose Gaya","DEF",86,14],
    ["Dimitri Foulquier","DEF",82,20],
    ["Jesus Vazquez","DEF",82,21],
    ["Arnau Martinez","DEF",85,22],
    ["Pablo Maffeo","DEF",84,24],

    // Yarim himoyachilar
    ["Guido Rodriguez","MID",85,2],
    ["Javi Guerra","MID",86,8],
    ["Aliou Dieng","MID",83,15],
    ["Pepelu","MID",85,18],
    ["Filip Ugrinic","MID",84,23],
    ["Ryunosuke Sato","MID",81,39],

    // Hujumchilar
    ["Umar Sadiq","FWD",84,6],
    ["Arnaut Danjuma","FWD",85,7],
    ["Hugo Duro","FWD",86,9],
    ["Harvey Elliott","FWD",87,10],
    ["Luis Rioja","FWD",84,11],
    ["Diego Lopez","FWD",84,16],
    ["Dani Raba","FWD",82,19],
    ["Sergi Canos","FWD",82,0]
  ],
    "HULL CITY": [
    // Darvozabonlar
    ["Jack Butland","GK",84,1],
    ["Dillon Phillips","GK",77,12],
    ["Konstantinos Tzolakis","GK",83,19],
    ["Archie Howard","GK",72,55],

    // Himoyachilar
    ["Lewie Coyle","DEF",81,2],
    ["Ryan Giles","DEF",82,3],
    ["Charlie Hughes","DEF",82,4],
    ["Semi Ajayi","DEF",82,6],
    ["John Egan","DEF",81,15],
    ["Paddy McNair","DEF",81,17],
    ["Brooke Norton-Cuffy","DEF",83,18],
    ["Lucas Herrington","DEF",76,22],
    ["Matt Targett","DEF",82,23],
    ["Nobel Mendy","DEF",82,32],

    // Yarim himoyachilar
    ["Hidemasa Morita","MID",85,5],
    ["Eliot Matazo","MID",82,8],
    ["Jens Hjerto-Dahl","MID",80,14],
    ["Oscar Zambrano","MID",80,20],
    ["Elliot Stroud","MID",80,21],
    ["Darko Gyabi","MID",81,24],
    ["Matt Crooks","MID",82,25],
    ["Kieran Dowell","MID",81,26],
    ["Regan Slater","MID",81,27],
    ["Lucas Gourna-Douath","MID",84,29],
    ["Abdulkadir Omur","MID",82,33],
    ["Christos Mouzakitis","MID",82,36],
    ["Tim Iroegbunam","MID",83,42],

    // Hujumchilar
    ["Sorba Thomas","FWD",83,7],
    ["Oliver McBurnie","FWD",84,9],
    ["Mohamed Belloumi","FWD",83,10],
    ["Joe Gelhardt","FWD",82,11],
    ["Ilyas Ansah","FWD",81,28],
    ["Robinio Vaz","FWD",80,47],
    ["Mohamed-Ali Cho","FWD",84,50]
  ],
    "ELCHE": [
    // Darvozabonlar
    ["Matias Dituro","GK",83,1],
    ["Alejandro Iturbe","GK",79,13],

    // Himoyachilar
    ["Buba Sangare","DEF",81,2],
    ["Roy Revivo","DEF",82,3],
    ["Bambo Diaby","DEF",81,4],
    ["Pedro Bigas","DEF",82,6],
    ["Kevin Lomonaco","DEF",84,15],
    ["Ruben Sanchez","DEF",81,22],
    ["Victor Chust","DEF",83,23],
    ["Matia Barzic","DEF",79,26],

    // Yarim himoyachilar
    ["Federico Redondo","MID",84,5],
    ["Yago Santiago","MID",81,7],
    ["Marc Aguado","MID",82,8],
    ["Facundo Buonanotte","MID",86,10],
    ["German Valera","MID",83,11],
    ["Gonzalo Villar","MID",83,12],
    ["Martim Neto","MID",82,16],
    ["Josan","MID",79,17],
    ["Thomas Lemar","MID",85,18],
    ["Grady Diangana","MID",83,19],
    ["Ali Houary","MID",78,29],
    ["Adam Boayar","MID",77,32],
    ["Javi Morcillo","MID",78,47],

    // Hujumchilar
    ["Ezequiel Ponce","FWD",83,9],
    ["Fer Nino","FWD",82,14],
    ["Tete Morente","FWD",83,20],
    ["Lucas Cepeda","FWD",83,21],
    ["Abiel Osorio","FWD",82,24]
  ],
    "IPSWICH TOWN": [
    // Darvozabonlar
    ["Alex Palmer","GK",83,1],
    ["David Button","GK",77,27],
    ["Christian Walton","GK",80,28],
    ["Kjell Scherpen","GK",82,37],

    // Himoyachilar
    ["Darnell Furlong","DEF",82,2],
    ["Leif Davis","DEF",85,3],
    ["Cedric Kipre","DEF",83,4],
    ["Issa Diop","DEF",84,6],
    ["Jacob Greaves","DEF",83,24],
    ["Dara O'Shea","DEF",84,26],
    ["Abdoul Ouattara","DEF",80,42],

    // Yarim himoyachilar
    ["Azor Matusiwa","MID",84,5],
    ["Julio Enciso","MID",86,10],
    ["Florentino","MID",85,12],
    ["Jack Taylor","MID",81,14],
    ["Kasey McAteer","MID",82,20],
    ["Sasa Lukic","MID",84,23],
    ["Exequiel Palacios","MID",87,25],
    ["Marcelino Nunez","MID",83,32],
    ["Anis Mehmeti","MID",82,33],
    ["Charlie Compton","MID",73,40],

    // Hujumchilar
    ["Abdul Fatawu","FWD",86,7],
    ["Sindre Egeli","FWD",82,8],
    ["Zian Flemming","FWD",84,9],
    ["Jaden Philogene","FWD",85,11],
    ["Emersonn","FWD",80,19],
    ["Chuba Akpom","FWD",83,29],
    ["Daizen Maeda","FWD",86,38]
  ],
    "ESPANYOL": [
    // Darvozabonlar
    ["Angel Fortuno","GK",82,1],
    ["Marko Dmitrovic","GK",84,13],

    // Himoyachilar
    ["Andoni Gorosabel","DEF",83,2],
    ["Quilindschy Hartman","DEF",84,3],
    ["Clemens Riedel","DEF",82,5],
    ["Leandro Cabrera","DEF",84,6],
    ["Unai Nunez","DEF",84,14],
    ["Vanja Drkusic","DEF",83,16],
    ["Roger Hinojo","DEF",77,21],
    ["Omar El Hilali","DEF",84,23],

    // Yarim himoyachilar
    ["Urko Gonzalez","MID",83,4],
    ["Edu Exposito","MID",84,8],
    ["Pol Lozano","MID",83,10],
    ["Gabriel Moscardo","MID",82,20],
    ["Cala","MID",80,22],
    ["Rafel Bauza","MID",79,26],
    ["Javi Hernandez","MID",81,28],

    // Hujumchilar
    ["Javi Puado","FWD",86,7],
    ["Roberto Fernandez","FWD",84,9],
    ["Pere Milla","FWD",83,11],
    ["Bryan Zaragoza","FWD",86,15],
    ["Jofre Carreras","FWD",82,17],
    ["Marcos Fernandez","FWD",80,18],
    ["Kike Garcia","FWD",82,19],
    ["Tyrhys Dolan","FWD",83,24]
  ],
    "RAYO VALLECANO": [
    // Darvozabonlar
    ["Dani Cardenas","GK",82,1],
    ["Augusto Batalla","GK",85,13],
    ["Emil Audero","GK",83,25],

    // Himoyachilar
    ["Andrei Ratiu","DEF",85,2],
    ["Marash Kumbulla","DEF",83,3],
    ["Luiz Felipe","DEF",84,5],
    ["Mujaid Sadick","DEF",80,15],
    ["Adrian Embarba","DEF",81,17],
    ["Ivan Balliu","DEF",82,20],
    ["Pelayo Fernandez","DEF",78,22],
    ["Florian Lejeune","DEF",85,24],
    ["Jozhua Vertrouwd","DEF",78,33],

    // Yarim himoyachilar
    ["Pedro Diaz","MID",83,4],
    ["Pathe Ciss","MID",84,6],
    ["Isi Palazon","MID",86,7],
    ["Unai Lopez","MID",83,8],
    ["Giorgi Tsitaishvili","MID",83,14],
    ["Alvaro Garcia","MID",85,18],
    ["Oscar Valentin","MID",82,23],
    ["Gonzalo Bouare","MID",76,36],

    // Hujumchilar
    ["Alemao","FWD",85,9],
    ["Sergio Camello","FWD",83,10],
    ["Randy Nteka","FWD",81,11],
    ["Jorge de Frutos","FWD",86,19],
    ["Fran Perez","FWD",84,21],
    ["Rayane Belaid","FWD",78,37]
  ],
    "LEVANTE": [
    // Darvozabonlar
    ["Pablo Campos","GK",82,1],
    ["Mathew Ryan","GK",84,13],
    ["Alex Primo","GK",75,32],

    // Himoyachilar
    ["Aissa Mandi","DEF",84,2],
    ["Ifeanyi Ndukwe","DEF",78,3],
    ["Adrian Dela","DEF",79,4],
    ["Jorge Cabello","DEF",79,14],
    ["Victor Garcia","DEF",82,17],
    ["Jeremy Toljan","DEF",83,22],
    ["Manu Sanchez","DEF",82,23],
    ["Nacho Perez","DEF",76,29],
    ["Marc Santos","DEF",74,33],

    // Yarim himoyachilar
    ["Hugo Sotelo","MID",84,5],
    ["Dani Requena","MID",80,6],
    ["Jon Ander Olasagasti","MID",82,8],
    ["Axel Tape","MID",79,16],
    ["Enzo Bardeli","MID",82,18],
    ["Oriol Rey","MID",81,20],
    ["Thiago Fernandez","MID",82,24],
    ["Paco Cortes","MID",79,27],

    // Hujumchilar
    ["Roger Brugue","FWD",84,7],
    ["Ivan Romero","FWD",84,9],
    ["Petar Ratkov","FWD",85,10],
    ["Yanis Musuayi","FWD",78,11],
    ["Karl Etta Eyong","FWD",85,21]
  ],
    "MALAGA": [
    // Darvozabonlar
    ["Alfonso Herrero","GK",85,1],
    ["Carlos Lopez","GK",78,13],

    // Himoyachilar
    ["Carlos Puga","DEF",81,3],
    ["Einar Galilea","DEF",82,4],
    ["Alex Pastor","DEF",80,5],
    ["Jose Salinas","DEF",83,12],
    ["Angel Recio","DEF",78,15],
    ["Diego Murillo","DEF",80,16],
    ["Fernando Calero","DEF",83,20],
    ["Juan Berrocal","DEF",81,25],
    ["Rafita","DEF",78,31],
    ["Adam Aznou","DEF",83,39],

    // Yarim himoyachilar
    ["Jens-Lys Cajuste","MID",84,2],
    ["Ramon Enriquez","MID",82,6],
    ["Haitam Abaida","MID",79,7],
    ["Carlos Dotor","MID",82,8],
    ["David Larrubia","MID",85,10],
    ["Joaquin Munoz","MID",82,11],
    ["Rafa Rodriguez","MID",81,14],
    ["Pablo Martinez","MID",83,18],
    ["Dani Lorenzo","MID",83,22],
    ["Izan Merino","MID",80,23],
    ["Aaron Ochoa","MID",78,35],

    // Hujumchilar
    ["Chupe","FWD",83,9],
    ["Juan Cruz","FWD",84,19],
    ["Adrian Nino","FWD",84,21],
    ["Eneko Jauregi","FWD",81,17],
    ["Julen Lobete","FWD",80,24]
  ],
    "RACING SANTANDER": [
    // Darvozabonlar
    ["Simon Eriksson","GK",82,1],
    ["Julen Agirrezabala","GK",85,13],

    // Himoyachilar
    ["Alvaro Mantilla","DEF",82,2],
    ["Aaron Martin","DEF",83,3],
    ["Manu Hernando","DEF",81,4],
    ["Pablo Ramon","DEF",83,5],
    ["Facundo Gonzalez","DEF",84,16],
    ["Jorge Salinas","DEF",79,17],
    ["Pedro Felipe","DEF",82,22],
    ["Jeanuël Belocian","DEF",83,24],

    // Yarim himoyachilar
    ["Inigo Sainz-Maza","MID",82,6],
    ["Andre Almeida","MID",85,8],
    ["Inigo Vicente","MID",86,10],
    ["Maguette Gueye","MID",82,14],
    ["Matteo Prati","MID",83,18],
    ["Sergio Canales","MID",88,20],
    ["Ivan Martin","MID",85,23],

    // Hujumchilar
    ["Giorgi Guliashvili","FWD",84,7],
    ["Juan Carlos Arana","FWD",84,9],
    ["Andres Martin","FWD",84,11],
    ["Asier Villalibre","FWD",83,12],
    ["Pablo Garcia","FWD",80,15],
    ["Iker Luque","FWD",78,19],
    ["Yassir Zabiri","FWD",82,21]
  ],
    "DEPORTIVO": [
    // Darvozabonlar
    ["German","GK",83,1],
    ["Leo Roman","GK",85,13],
    ["Alvaro Ferllo","GK",79,25],

    // Himoyachilar
    ["Adria Alti","DEF",82,2],
    ["Arnau Comas","DEF",82,3],
    ["Lucas Noubi","DEF",81,4],
    ["Dani Barcia","DEF",83,5],
    ["Giacomo Quagliata","DEF",82,12],
    ["Miguel Loureiro","DEF",84,15],
    ["Angelino","DEF",86,17],
    ["Jose Maria Gimenez","DEF",87,20],
    ["Bright Ede","DEF",79,22],
    ["Ximo Navarro","DEF",82,23],

    // Yarim himoyachilar
    ["Marc Casado","MID",86,6],
    ["Diego Villares","MID",83,8],
    ["Yeremay","MID",88,10],
    ["David Mella","MID",84,11],
    ["Riki Rodriguez","MID",83,14],
    ["Lorenzo Amatucci","MID",83,16],
    ["Jonathan Asp Jensen","MID",82,18],
    ["Mario Soriano","MID",85,21],

    // Hujumchilar
    ["Pierre-Emerick Aubameyang","FWD",87,7],
    ["Zakaria Eddahchouri","FWD",84,9],
    ["Luismi Cruz","FWD",83,19],
    ["Adama Traore","FWD",85,24],
    ["Nsongo Bil","FWD",80,32]
  ],
};
