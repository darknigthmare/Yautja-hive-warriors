/* Gameplay pacing ceiling, not a damage multiplier or guaranteed losses. */
export function remoteLossCeiling(engagedCount,enabled=false){
 if(!enabled||!Number.isSafeInteger(engagedCount)||engagedCount<0)return 1;
 if(engagedCount<=100)return 1;
 if(engagedCount<=500)return 2;
 if(engagedCount<=1000)return 4;
 if(engagedCount<=2500)return 8;
 if(engagedCount<=5000)return 16;
 return 32;
}
