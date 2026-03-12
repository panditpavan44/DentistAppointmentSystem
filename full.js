let a = prompt("Enter a value:");
let b = prompt("Enter another value:");

let c = tointeger(a);
let d = tointeger(b);
if (c && d) {
    let sum = c + d;
    alert("The sum is: " + sum);
} else {
    alert("Invalid input. Please enter valid numbers.");
}
if (c < d) {
    alert(c + " is less than " + d);
} else if (c > d) {
    alert(c + " is greater than " + d);
} else {
    alert(c + " is equal to " + d);
}
if (c==d){
    alert(c + " is equal to " + d);
}
