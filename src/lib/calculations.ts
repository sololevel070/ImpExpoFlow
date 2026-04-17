export const calculateLandedCost = (
    productCost: number,
    freight: number,
    insurance: number,
    dutiesPercent: number,
    otherFees: number = 0
) => {
    const cifValue = productCost + freight + insurance;
    const dutyAmount = cifValue * (dutiesPercent / 100);
    const landedCost = cifValue + dutyAmount + otherFees;
    return {
        cifValue,
        dutyAmount,
        landedCost,
        breakdown: {
            productCost,
            freight,
            insurance,
            duties: dutyAmount,
            other: otherFees
        }
    };
};

export const calculateProfitMargin = (sellPrice: number, landedCost: number) => {
    if (sellPrice === 0) return 0;
    const profit = sellPrice - landedCost;
    return (profit / sellPrice) * 100;
};
