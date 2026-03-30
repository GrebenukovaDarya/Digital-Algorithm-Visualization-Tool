function validateSpeed(val){
    try {
      const number = parseInt(val);
  
      if(isNaN(number)){
        throw new Error("not number");
      }
      return Number.isInteger(number) && number >= 100 && number <= 10000;
  
    } catch (error) {
      return false;
    }
}

function validateIsNumber(value) {

    const number = parseInt(value);

    if (isNaN(number)){
        
        return false;
    }
    
    return true;
}

function validateRange (value, min, max) {
    //console.log("value, min, max:", value, min, max);
    if (value < min || value > max) {
       // console.log("validation range:", value >= min && value <= max);
        return false;
    }
    // console.log("s fine");
    return true;
}

