const LEVELS = [
    {
        id: 1,
        title: "Level 1: The Syntax Slayer",
        description: "A wild Syntax Bug appears! Fix the missing semicolon.",
        monsterName: "Syntax Bug",
        monsterSprite: "🐛",
        bugType: "Missing Semicolon",
        monsterHP: 50,
        buggyCode: `function greet(name) {
    console.log("Hello, " + name)
    return true;
}

greet("Hero");`,
        correctCode: `function greet(name) {
    console.log("Hello, " + name);
    return true;
}

greet("Hero");`,
        hint: "Look carefully at the end of the console.log line. Something's missing!",
        tests: [
            { input: "Hero", expected: "Hello, Hero" }
        ]
    },
    {
        id: 2,
        title: "Level 2: The Logic Lurker",
        description: "This bug messes with your logic! Fix the comparison operator.",
        monsterName: "Logic Lurker",
        monsterSprite: "👽",
        bugType: "Wrong Operator",
        monsterHP: 75,
        buggyCode: `function isAdult(age) {
    if (age = 18) {
        return true;
    }
    return false;
}

console.log(isAdult(20));`,
        correctCode: `function isAdult(age) {
    if (age >= 18) {
        return true;
    }
    return false;
}

console.log(isAdult(20));`,
        hint: "Assignment (=) vs Comparison (==, >=, <=). Which one should you use?",
        tests: [
            { input: 20, expected: true },
            { input: 17, expected: false }
        ]
    },
    {
        id: 3,
        title: "Level 3: The Array Anomaly",
        description: "Off-by-one errors are this monster's specialty!",
        monsterName: "Array Anomaly",
        monsterSprite: "🤖",
        bugType: "Off-by-One Error",
        monsterHP: 100,
        buggyCode: `function sumArray(arr) {
    let total = 0;
    for (let i = 0; i <= arr.length; i++) {
        total += arr[i];
    }
    return total;
}

console.log(sumArray([1, 2, 3, 4, 5]));`,
        correctCode: `function sumArray(arr) {
    let total = 0;
    for (let i = 0; i < arr.length; i++) {
        total += arr[i];
    }
    return total;
}

console.log(sumArray([1, 2, 3, 4, 5]));`,
        hint: "Array indices go from 0 to length-1. Check your loop condition!",
        tests: [
            { input: [1, 2, 3, 4, 5], expected: 15 }
        ]
    },
    {
        id: 4,
        title: "Level 4: The Infinite Imp",
        description: "This bug will trap you forever! Break the infinite loop!",
        monsterName: "Infinite Imp",
        monsterSprite: "😈",
        bugType: "Infinite Loop",
        monsterHP: 120,
        buggyCode: `function countdown(n) {
    while (n > 0) {
        console.log(n);
        // Missing something here!
    }
    console.log("Blast off!");
}

countdown(3);`,
        correctCode: `function countdown(n) {
    while (n > 0) {
        console.log(n);
        n--;
    }
    console.log("Blast off!");
}

countdown(3);`,
        hint: "The loop needs to change the condition variable! What's missing inside the loop?",
        tests: [
            { input: 3, expected: "3\n2\n1\nBlast off!" }
        ]
    },
    {
        id: 5,
        title: "BOSS: The Null Nightmare",
        description: "The final boss! Multiple bugs in one function!",
        monsterName: "NULL NIGHTMARE",
        monsterSprite: "💀",
        bugType: "Multiple Bugs",
        monsterHP: 200,
        buggyCode: `function getUserData(user) {
    if (user = null) {
        return "No user"
    }
    return "User: " + user.name
}

let result = getUserData(null);
console.log(result);`,
        correctCode: `function getUserData(user) {
    if (user === null) {
        return "No user";
    }
    return "User: " + user.name;
}

let result = getUserData(null);
console.log(result);`,
        hint: "TWO bugs: Check the comparison operator AND missing semicolons!",
        tests: [
            { input: null, expected: "No user" }
        ]
    }
];