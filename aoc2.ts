const testInputs: string[] = ["obbvb", "roygbv", "vbgyor", "vvvvvv"]
const testInputs2: string[] = [ "rybryb", "vrvbvg", "groovyyoyo", "roygbvroygbvroygbv"]
const realInput: string = "ryyrvrbobvovorobrvvobbororboyvvrbobroboborovboryroyorrooorbborboboyooovrrorovrvbrrryooooorrbrorrrybyrrvyrbborooroooryboyvvybybrbrovyrrrobbrbyybrrvrrryovrovyyvyrrborobrvrobryyrborvovrrrroorrrvryryrryyovbvyboybvoorrbybbrvrbvooyoybborbybvboooorvoyrybrbbrrbbryobrrbrrbrrrooyrrrovvrbrrrbrobrobboyrrrbrororbvrrybvoyovyvbbbrooyvbrrooboobrbrbrborrrryrvborboororryvbrrbrrrbbyobbrryoovbbbyoobbryboobrrrborbbrorvyybvborvoorobrbyrrvbyorybbvbyobboryoorrbvorvbbbyvoryorybrbroobrorryyyroorbovbybrrbrrobbbbvorovryrovbrrrrybrorbryboorvboyrvoorrrbrbvovbbvrvrororobbbrrvroooyobvooyvrbrroyrrroryvrbboyrrvorooorybbyvorrorobbrorbborrbbbbvovryvbvbvvooybbboyyrbrvyvrroobobroyoorroyroovoobborrobyroobrboroooovoobbbvrorrrovrbrybbvbyobyrbbybrbyoroyobbbrvrvyrrobyoobrorvyoroborrorroryoyboyvooobbobyvvbyrbrrbbbrroroyrorbvororrooybobroobrrbbrrorbrboobrbobbrboyvvboooryrorvrvrbrbovrrrrbvrorrooroobyoobbyboryrvryrbbrorybyoooorbrrbobbyooryborybvbybrovobroyyovvvrvoyrovryvroybrvvyroyboooybooyorrorbrobobvoyoobyryyryvoobovbyybovybovoryrorrvrorrybyybrrboo"

const COLORS = ["r", "o", "y", "g", "b", "v"]
const rank = new Map(COLORS.map((c, i) => [c, i]))

function getTotalTravel(input: string): number {
  let curRank: number = 0
  let movement = 0
  for (const char of input) {
    const newRank = rank.get(char) ?? 0
    let newMove = 0
    if (curRank >= newRank)  newMove = (6 - (curRank - newRank))
    else newMove = newRank - curRank
    curRank = newRank
    movement += newMove
  } 
  return movement
}

function maximizeTravel(input:string): number {
  const counts = new Map<string, number>()
  for (const char of input) {
    counts.set(char, (counts.get(char) ?? 0) + 1)
  }
  let maxTravel = (counts.get("r") ?? 0) * 6
  let pRank = 0
  for (const char of COLORS.toReversed()) {
    const newRank = rank.get(char) ?? 0
    const count = counts.get(char) ?? 0
    if(char == COLORS[0] || count == 0 ) {
      continue
    }
    maxTravel += ((count - 1) * 6) + (newRank - pRank + 6) % 6 || 6

    pRank = newRank
  }

  return maxTravel
}
function runAllTests() {
  for (const input of testInputs) {
    // console.log(getTotalTravel(input))
  }
   for (const input of testInputs2) {
    console.log("max", maximizeTravel(input))
  
  }
}

// runAllTests()
console.log(maximizeTravel(realInput))
// console.log(getTotalTravel(realInput))
