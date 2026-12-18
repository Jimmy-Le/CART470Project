// Each camera key is time in seconds, eye and target in km east/up/south from Montréal.
const key=(time,position,target)=>({time,position,target})
export const FLIGHT={
  duration:40,phoneDuration:30,fov:43,
  // Opening act (Dec 17, for the museum): the whole map waits for a tap,
  // then the camera dives for this many seconds down to the compass (t=0).
  prelude:5.5,
  frames:[
    key(0,[-12.15,2.95,13.45],[-12.15,0,13.45]),
    key(1.8,[-12.15,2.67,13.45],[-12.15,0,13.45]),
    key(3,[-12.74,2.34,13.56],[-11.68,0,13.45]),
    key(4.9,[-11.1,.94,13.27],[-4.3,0,12.7]),
    key(6.65,[-4.3,.69,12.91],[2.8,0,10.58]),
    key(8,[4.2,.78,10.12],[9,0,6.2]),
    key(9.15,[9.84,.51,6.88],[11.20,.12,5.77]),
    key(10,[10.41,.40,6.52],[11.28,.14,5.79]),
    // Dec 18: Habitat 67 left the flight, so its stop is gone. The camera
    // now drifts back from the lock as the ship leaves it (11.0) and meets
    // the Biosphère from the south (12.02, 12.83), the way it is heading, so
    // it no longer swings round twice. The Stade and the refinery are also
    // seen a little more from the south (15.87, 16.32, 19.55, 20.15; the
    // last two were at 19.35 and 19.94), easing the turns either side.
    // Before: key(10.65,[10.34,.67,3.24],[10.80,.10,2.22]),
    // key(11.19,[10.62,.66,3.11],[10.80,.09,2.21]),
    // key(12.02,[8.61,.43,3.91],[8.08,.098,3.00]), key(12.83,[8.30,.305,3.71],[8.08,.086,2.99]),
    // key(15.87,[8.05,.59,-2.71],[7.66,.23,-4.2]), key(16.32,[7.96,.49,-3.15],[7.66,.21,-4.2]),
    // key(19.35,[11.21,.52,-12.38],[10.66,.19,-13.34]), key(19.94,[11.07,.534,-12.57],[10.65,.228,-13.36]).
    // Turn rate through the low flight: peak 39 to 31 deg/s, mean 16 to 12.
    key(11.0,[9.3,.55,5.6],[10.06,.1,3.97]),
    key(12.02,[7.90,.43,4.03],[8.08,.098,3.00]),
    key(12.83,[8.01,.305,3.74],[8.08,.086,2.99]),
    key(13.48,[8.97,.46,1.97],[9.08,.10,.53]),
    key(14.05,[9.145,.30,1.12],[9.105,.13,.50]),
    key(14.78,[8.80,.467,.413],[8.54,.16,-.23]),
    key(15.87,[7.74,.59,-2.67],[7.66,.23,-4.2]),
    key(16.32,[7.76,.49,-3.11],[7.66,.21,-4.2]),
    key(17.12,[9.26,.50,-4.05],[9.61,.14,-5.05]),
    key(18,[9.28,.42,-4.29],[9.61,.13,-5.05]),
    key(18.59,[10.84,.81,-6.14],[11.9,.03,-10.5]),
    key(19.55,[10.85,.52,-12.26],[10.66,.19,-13.34]),
    key(20.15,[10.81,.534,-12.47],[10.65,.228,-13.36]),
    key(21.2,[14.27,3.92,-15.66],[11.81,0,-18.3]),
    key(23.3,[21.6,18.6,-13.3],[5.3,0,-3.6]),
    key(26.2,[20.0,38.4,9.7],[1.15,0,-1.7]),
    key(29.6,[1,58,12],[-3.7,0,-3.5]),
    key(33.7,[-3.55,65,-2.7],[-4.08,0,-3.5]),
    key(37,[-4.08,73,-3.5],[-4.08,0,-3.5])
  ],
  // Beginning and duration of each fold. (habitat is no longer in the
  // atlas, so its entry is unused.)
  landmarks:{champlain:[7.52,1.47],lock:[9.2,1.13],habitat:[10.71,1.26],
    biosphere:[12.42,1.25],cartier:[13.02,1.22],stade:[14.2,1.35],
    port:[15.64,1.29],refinery:[17.62,1.37]},
  gates:[10.05,10.98],lift:[9.94,10.92],ship:[10.37,12.50],hills:[4.1,8.2],
  ink:{first:15,last:30,stagger:.14,starts:[15,22.7,25.6,27.9],shore:1.24},
  flatten:[31.4,36.7],dissolve:[37.25,39.95],title:[34.5,35.8],
  lines:[[35.9,37.15],[37.3,38.48]],explore:[38.65,39.82],
  // away (Dec 18): the camera climbs away from the river; the sounds fade.
  cues:{rotor:.22,river:4.08,away:21.5,arrive:34.5},
  bridges:{champlain:[-73.504,45.468],cartier:[-73.5411,45.5214]},
  budget:{high:18.7,medium:27,probeMs:890}
}
