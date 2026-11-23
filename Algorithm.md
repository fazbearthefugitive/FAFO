Originally two funcs - SoP, PoS. PoS - the "opposite" of a SoP. So that is why we can focus firstly on the SoP.

#Creating the SoP in the canonical form
Our map has the exact amount of values(cells). For basic understanding we can imagine the K-map for 3 values(cells). Each cell has its own number(id), so the scheme for 3 values:

**AB**| **00** | **01** | **11** | **10**
**0** | 0  | 2  | 6  | 4
**1** | 1  | 3  | 7  | 5

The first way of an algorithm idea:
The user types the 0 and 1 in the cells. When the button ```Convert``` is pressed, the array of products is created. For example, the K-map:

**AB**| **00** | **01** | **11** | **10**
**0** | 0  | 0  | 0  | 0
**1** | 1  | 1  | 0  | 1

The array[A'B'C, A'BC, AB'C'] is created. This array can be created by the loop, every iteration goes *through every cell* and if the cell has '0' we write *nothing* into the array, if the opposite situation '1', we write product of the values: 'A', 'B' and 'C' in accordance of *position* of that cell.

#How the canonical form is implemented
**The data.** The map is stored in the one-dimensional array ```cells``` with 2^n values (n - the number of variables). The index in the array = the number(id) of the cell, so ```cells[5]``` is the cell 5 from the scheme above.

**The cell -> the product.** The function ```indexToProduct(index, n)``` turns the id of a cell into the product. The id in binary shows the values of the variables: 5 = 101, so A=1, B=0, C=1 and the product is AB'C. The loop goes through every bit: if the bit is '1' we write the letter, if '0' we write the letter with ' (A, B', C).

**The array of products.** The function ```buildSoP(cells, n)``` goes through every cell and if the cell has '1' it puts ```indexToProduct(i, n)``` into the array. For example, cells [0,1,0,1,0,1,0,0] with n = 3 gives the array [A'B'C, A'BC, AB'C].

**Drawing the map.** The order of the cells on the screen is *not* the order of the ids. The headers go by the Gray code (00, 01, 11, 10), so that the neighbour cells differ by exactly one bit. We keep it in two arrays: ```rowOrder = [0, 1]``` (values of C) and ```colOrder = [0, 1, 3, 2]``` (values of AB). The id of the cell on the screen = (value of AB) * 2 + (value of C). The click on a cell changes 0 to 1 and back, in the state of the component.

**The Convert button.** When the button ```Convert``` is pressed, the handler calls ```buildSoP(cells, 3)``` and puts the array of products into the second state, ```sop```. While ```sop``` is ```null``` nothing is shown. After that the array is glued into one string by ```join(' + ')```, for example A'B'C + A'BC + AB'C. If the array is empty (all the cells are '0'), the function is always 0, so we show '0'. The result is *not* updated on the click on a cell, only when ```Convert``` is pressed again.

**The map for 2, 3 and 4 variables.** The number of variables ```n``` (2, 3 or 4) is kept in the state, and everything else is *calculated* from it. The first variables go to the columns, the rest go to the rows: ```colBits = ceil(n / 2)``` and ```rowBits = n - colBits```. So for n = 2 the columns are A and the rows are B (2x2), for n = 3 the columns are AB and the rows are C (2x4), for n = 4 the columns are AB and the rows are CD (4x4). The id of the cell = (value of the column) * 2^rowBits + (value of the row), for n = 3 it is the same (value of AB) * 2 + (value of C) as before. When n is changed, the array ```cells``` is created again (2^n zeros) and the old result is cleared.

**The Gray code.** The function ```grayOrder(bits)``` gives the order of the headers for any number of bits: the number ```i``` in the Gray code is ```i ^ (i >> 1)```. For example ```grayOrder(2)``` = [0, 1, 3, 2], that is 00, 01, 11, 10.

#Creating the PoS in the canonical form
The PoS is the "opposite" of the SoP, so the algorithm is almost the same, but we look at the *zeros* and use *sums* instead of products. For every cell with '0' we write the sum (the maxterm) of the variables, and the sums are multiplied. The rule for the variable is *opposite* to the SoP: if the bit is '0' we write the letter as it is, if the bit is '1' we write the letter with '. For example the cell 5 = 101 gives (A' + B + C'), because the function must be 0 exactly in that cell. For the K-map:

**AB**| **00** | **01** | **11** | **10**
**0** | 0  | 0  | 0  | 0
**1** | 1  | 1  | 0  | 1

the zeros are in the cells 0, 2, 4, 6, 7 and each zero gives one sum: (A + B + C), (A + B' + C), (A' + B + C), (A' + B' + C), (A' + B' + C').

**The implementation.** The function ```indexToSum(index, n)``` is the twin of ```indexToProduct```: it takes the binary form of the id, and puts the letter (or the letter with ') into the array of terms, then glues them by ```" + "``` and puts into the brackets. The function ```buildPoS(cells, n)``` is the twin of ```buildSoP```: the loop goes through every cell and if the cell has '0' it puts ```indexToSum(i, n)``` into the array. For example cells [0,1,0,1,0,1,0,0] with n = 3 give [(A + B + C), (A + B' + C), (A' + B + C), (A' + B' + C), (A' + B' + C')].

**The output.** The button ```Convert``` now calculates both forms at once and keeps them in two states, ```sop``` and ```pos```. The sums are written one after another, so the result looks like (A + B + C)(A + B' + C). If there are no zeros in the map (the array is empty), the function is always 1, so we show '1'. If there are no ones (SoP array is empty), we show '0'. When n is changed, both results are cleared.

#Simplifying the SoP(canonical form)
