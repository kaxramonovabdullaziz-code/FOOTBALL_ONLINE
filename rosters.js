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
  ]
};
