// Sample inventory. Prices use cents so cart arithmetic stays exact.
export const categories = ['Clocks', 'Audio', 'Computers', 'Displays', 'Components', 'Storage', 'Archive', 'Future Gadget Lab']

export const products = [
  {
    id: 'nixie', name: 'Walnut Nixie Clock', category: 'Clocks', price: 18900, stock: 6,
    year: 2025, condition: 'New', detail: 'Four glass tubes · Walnut base',
    description: 'Four glowing numerals sit in a solid walnut base. Look closely at each tube and you can see the stack of wire digits waiting for their turn.',
  },
  {
    id: 'cassette', name: 'Pocket Cassette Player', category: 'Audio', price: 8900, stock: 4,
    year: 1986, condition: 'Restored', detail: 'Stereo · Headphones included',
    description: 'A pocket-sized player with mechanical transport keys, a fresh drive belt and a pair of orange foam headphones. Ready for the mixtapes in the back of your drawer.',
  },
  {
    id: 'macintosh', name: 'Macintosh 128K', category: 'Computers', price: 54900, stock: 1,
    year: 1984, condition: 'Restored', detail: '9-inch CRT · 128 KB RAM',
    description: 'The compact computer that put a graphical desktop on the desk itself. This restored example pairs a monochrome display with its matching keyboard and single-button mouse.',
  },
  {
    id: 'horizon', name: 'Horizon Pixel Display', category: 'Displays', price: 11900, stock: 8,
    year: 2026, condition: 'New', detail: 'RGB LED matrix · USB-C',
    description: 'A little landscape for the corner of your desk. Load a favorite pixel scene or let the colors drift from morning blue to a warm evening sunset.',
  },
  {
    id: 'processor', name: '486 Ceramic CPU', category: 'Components', price: 4900, stock: 3,
    year: 1992, condition: 'Vintage', detail: 'Ceramic package · Gold pins',
    description: 'A keepsake from the era of DOS games and turbo buttons. This retired processor is sold as a display piece, with its lid and pin grid intact.',
  },
  {
    id: 'floppy', name: 'Floppy Disk Trio', category: 'Storage', price: 1450, stock: 12,
    year: 1996, condition: 'Vintage', detail: '3.5-inch · 1.44 MB each',
    description: 'Three colorful high-density disks with sliding metal shutters. Freshly formatted and ready to hold your next short story, a handful of icons or a very small game.',
  },
  {
    id: 'radio', name: 'Olive Transistor Radio', category: 'Audio', price: 7500, stock: 2,
    year: 1973, condition: 'Restored', detail: 'AM/FM · Analog tuning',
    description: 'A cloth grille, brushed metal face and a big tuning dial with just the right amount of resistance. The speaker and controls have been cleaned and tested.',
  },
  {
    id: 'flip', name: 'Daybreak Flip Clock', category: 'Clocks', price: 9900, stock: 5,
    year: 1978, condition: 'Restored', detail: '24-hour · Mechanical flaps',
    description: 'Every minute lands with a soft click inside the rounded tangerine case. A classic bedside clock with high-contrast numbers and a polished metal foot.',
  },
  {
    id: 'vic20', name: 'Commodore VIC-20', category: 'Computers', price: 16900, stock: 2,
    year: 1981, condition: 'Vintage', detail: '5 KB RAM · BASIC V2', archive: true,
    description: 'The cream case and brown keys might remind you of the Commodore 64. This earlier model packs a whole home computer into the keyboard, with a cartridge slot for games and a BASIC prompt for writing your own.',
  },
  {
    id: 'commodore', name: 'Commodore 64', category: 'Computers', price: 21900, stock: 2,
    year: 1982, condition: 'Restored', detail: '64 KB RAM · BASIC V2',
    description: 'An entire home computer tucked under a row of chunky brown keys. Plug it into a compatible display to rediscover BASIC and the sound of the SID chip.',
  },
  {
    id: 'tv', name: 'Studio Mini CRT', category: 'Displays', price: 13900, stock: 1,
    year: 1981, condition: 'Restored', detail: 'Color CRT · Composite input',
    description: 'A small curved screen with a cream shell and two silver dials. The composite input makes it a natural match for a vintage game console.',
  },
  {
    id: 'zip', name: 'Zip 100 Drive', category: 'Storage', price: 4500, stock: 4,
    year: 1999, condition: 'Vintage', detail: 'USB · 100 MB disk included',
    description: 'A translucent blue drive from the brief reign of the superfloppy. Comes with a blank disk so you can try the satisfying spring-loaded eject mechanism.',
  },
  {
    id: 'sound', name: '16-bit Sound Card', category: 'Components', price: 5950, stock: 2,
    year: 1994, condition: 'Vintage', detail: 'ISA bus · Game port',
    description: 'Bring a period PC build back to life with a dedicated sound card. The original bracket, joystick port and audio jacks are all in place.',
  },
  {
    id: 'thinkpad', name: 'ThinkPad 700C', category: 'Computers', price: 34900, stock: 0,
    year: 1992, condition: 'Vintage', detail: '10.4-inch LCD · TrackPoint',
    description: 'A boxy early notebook with a deep keyboard and a little red pointing stick. Runs on the included power adapter. The vintage battery no longer holds a charge.',
  },
  {
    id: 'turntable', name: 'Walnut Turntable', category: 'Audio', price: 26500, stock: 2,
    year: 1976, condition: 'Restored', detail: 'Belt drive · 33⅓ and 45 RPM',
    description: 'A brushed deck framed in dark walnut. We fitted a fresh belt and stylus so all you need is a phono input and a record worth playing all the way through.',
  },
  {
    id: 'vfd', name: 'Aurora VFD Clock', category: 'Clocks', price: 14500, stock: 3,
    year: 2024, condition: 'New', detail: 'Vacuum fluorescent tube · USB',
    description: 'Cool blue-green digits float in a single glass cylinder. A modern timekeeper built around a vintage vacuum fluorescent display, with adjustable brightness.',
  },
  {
    id: 'drive', name: 'Hard Disk Study Model', category: 'Storage', price: 2900, stock: 4,
    year: 2001, condition: 'Display only', detail: '3.5-inch · Nonfunctional',
    description: 'A retired hard drive opened to reveal the polished platter, actuator arm and spindle. A useful desk model for seeing how magnetic storage works.',
  },
  {
    id: 'ram', name: 'SDRAM Pair', category: 'Components', price: 1900, stock: 8,
    year: 1999, condition: 'Vintage', detail: 'PC100 · 2 × 64 MB',
    description: 'Matching sticks of desktop memory for a late-nineties rebuild. Each module has been tested and arrives in its own anti-static sleeve.',
  },
  {
    id: 'arcade', name: 'Arcade Dot Matrix', category: 'Displays', price: 7900, stock: 7,
    year: 2025, condition: 'New', detail: 'Amber LEDs · USB-C',
    description: 'A desktop sign in a vented orange case. Choose a pattern from the built-in sprite library or draw your own tiny character, one amber dot at a time.',
  },
  {
    id: 'ibm', name: 'IBM 5100 Portable', category: 'Computers', price: 189900, stock: 1,
    year: 1975, condition: 'Vintage', detail: 'Built-in CRT · Tape drive', archive: true,
    description: 'Portability once meant fitting the keyboard, screen and tape drive into one substantial case. This example has a German keyboard and comes from a private collection.',
  },
  {
    id: 'steel', name: 'Steel Nixie Clock', category: 'Clocks', price: 29900, stock: 3,
    year: 2020, condition: 'Pre-owned', detail: 'Six tubes · Brushed metal', archive: true,
    description: 'A line of tall glass tubes held in individual metal sleeves. The exposed circuit board lets you see what drives the warm glow of each digit.',
  },
  {
    id: 'sharp', name: 'Sharp Pocket Computer', category: 'Computers', price: 8500, stock: 2,
    year: 1985, condition: 'Vintage', detail: 'LCD · Protective sleeve', archive: true,
    description: 'A calculator-sized computer with a full alphabet under your fingertips. The slim black cover keeps the keys safe between sessions.',
  },
  {
    id: 'silicon', name: 'Vintage CPU Assortment', category: 'Components', price: 6500, stock: 7,
    year: '1990s', condition: 'Display only', detail: 'Set of five · Assorted packages', archive: true,
    description: 'A selection of five retired processors from the collection pictured. Each set varies, with a mix of chip sizes, packages and colors for your display shelf.',
  },
  {
    id: 'phonewave', name: 'PhoneWave (name subject to change)', category: 'Future Gadget Lab', price: 12000, stock: 1,
    year: 2010, condition: 'Prototype', detail: 'Mobile phone included · Fictional gadget',
    description: 'We attached a mobile phone to a microwave so you could warm dinner on the way home. By complete accident, it also sends messages to the past. Our first successful transmission was “Take the banana out.” It arrived too late.',
  },
  {
    id: 'meter', name: 'Divergence Meter', category: 'Future Gadget Lab', price: 23900, stock: 2,
    year: 2011, condition: 'Replica', detail: 'Eight tubes · Illustrated concept',
    description: 'An eight-tube science fiction prop replica built around an exposed circuit board. The artwork shows the inspiration for this desktop display.',
  },
  {
    id: 'time-machine', name: 'Time Machine', category: 'Future Gadget Lab', price: 1048596, stock: 1,
    year: 2036, condition: 'Pre-owned', detail: 'Rooftop pickup · Yesterday delivery available',
    description: 'You already bought this next Thursday. The previous owner is due to return it on Tuesday, so please act fast. Ideal for fixing missed deadlines, regrettable haircuts and that one thing you said in 2014. Warranty expired tomorrow.',
  },
  {
    id: 'darling', name: 'Darling you Idiot!', category: 'Future Gadget Lab', price: 6900, stock: 4,
    year: 2010, condition: 'Replica', detail: 'Two wristbands · One meter of personal space',
    description: 'In the story, these matching wristbands track your vitals and zap you both if you argue or stray more than a meter apart. Holding hands keeps the peace. Our harmless prop pair leaves the shocking part to your joint bank statement.',
  },
  {
    id: 'bit', name: 'Bit Particle Gun', category: 'Future Gadget Lab', price: 2499, stock: 8,
    year: 2010, condition: 'Replica', detail: 'TV remote · Channel + only',
    description: 'A toy ray gun reborn as a TV remote. Pull the trigger to go up one channel. Missed your show? Just fire another 237 times. Batteries included. Volume control is a separate research project.',
  },
]
