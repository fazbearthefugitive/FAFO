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

**The Convert button.** When the button ```Convert``` is pressed, the handler calls ```buildSoP(cells, 3)``` and puts the array of products into the second state, ```sop```. While ```sop``` is ```null``` nothing is shown. After that the array is glued into one string by ```join(' + ')```, for example A'B'C + A'BC + AB'C. If the array is empty (all the cells are '0'), the function is always 0, so we show '0'. All the results are kept in one state, ```result```. The click on a cell clears it, so the old result never stays on the screen near the other map; the new one appears when ```Convert``` is pressed again.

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
The simplifying is the grouping of the neighbour cells. The group of 1, 2, 4, 8 or 16 cells is the rectangle on the map (it can go over the edge of the map, because the headers are in the Gray code), and the group gives one short product, where only the variables which do *not* change inside of the group are left. For example the cells 1 and 3 (001 and 011) give A'C, because B changes inside the group and disappears.

**The group as a pattern.** We do not search the rectangles by eyes, we describe the group by two numbers: ```mask``` (which variables are fixed, bit '1' = fixed) and ```value``` (the values of the fixed variables). The cell i is in the group if ```(i & mask) === value```. For the cells 1 and 3 in the map for 3 variables: mask = 101, value = 001, so A = 0, C = 1 and B is free. The groups over the edge of the map work by themselves, because we count by the ids and not by the pictures.

**Step 1: all the possible groups.** The loop goes through every ```mask``` and every possible ```value``` of that mask (the submasks of the mask). The group is good (the implicant) if *all* the cells in it are '1'.

**Step 2: only the biggest groups.** The good group is *prime* if it can not be made bigger: if we free one of the fixed variables (remove the bit from the mask), the group stops being good. For example the group of the cell 1 alone (A'B'C) is not prime, because it can be extended to A'C.

**Step 3: the smallest set of the groups.** The cells with '1' must be covered by the groups. At first we take the *essential* groups: if some cell is covered by only one prime group, this group is a must. If some cells are still not covered, we try all the combinations of the rest of the groups and take the one with the smallest number of groups, and if it is a tie - with the smallest number of letters.

**The implementation.** ```minimizeGroups(cells, n, target)``` does the steps 1-3 (target = 1 for the SoP, target = 0 for the PoS) and returns the chosen groups with the list of the covered cells (we will need it later to paint the groups on the map). ```minimizeSoP(cells, n)``` turns every group into the product: for every *fixed* variable we write the letter if its bit is '1' and the letter with ' if its bit is '0'. If nothing is fixed (the group is the whole map) the function is always 1. ```minimizePoS(cells, n)``` is the same algorithm, but it groups the *zeros* and writes the sums with the opposite rule (the bit '1' - the letter with '), like in the canonical PoS. The button ```Convert``` shows the minimal forms under the canonical ones.

For example the K-map for 4 variables with the '1' in the cells 0, 1, 2, 5, 6, 7, 8, 9, 10, 14 gives B'C' + CD' + A'BD. The checking: for 18000 random maps (n = 2, 3, 4) the chosen groups always cover exactly the cells with '1' (and for the PoS - with '0').

**The highlighting of the groups.** The function ```minimizeGroups``` returns for every group the list ```covers``` (the ids of its cells), so the map can show the groups. Every group has its own colour (the array ```GROUP_COLORS```, the group number k has the k-th colour), the cells of the group are painted in it, and under the number of the cell there is one small dot for every group the cell belongs to, because the groups can overlap. The same colours are used for the terms in the line ```Minimal SoP``` / ```Minimal PoS```, so it is easy to see which term gives which group. The buttons ```SoP``` / ```PoS``` over the results choose what is painted: the groups of '1' (SoP) or the groups of '0' (PoS), the cells which are not in the groups of the chosen form stay as they were.

#The don't care cells (X)
Some cells of the map can be *don't care*: we do not care what the function is in this cell, it can be '0' or '1', whatever is better for us. The click on a cell now goes in the circle 0 -> 1 -> X -> 0, and in the array ```cells``` the don't care cell is the string ```'X'```.

**What changes.** The canonical forms are not changed: the SoP is built only from the '1' cells and the PoS only from the '0' cells, the X cells are skipped. The simplifying is changed in two places. At first, the group is good (the implicant) if it has only the target cells *and X cells* (the target is '1' for the SoP and '0' for the PoS), so the X cell can help to make the group bigger. At second, the X cell must *not* be covered, because we do not have to get it: the groups are chosen only to cover the target cells, and the group which has *only* X cells is thrown away, it is useless.

**An example.** The cell 1 is '1', the neighbour cell 3 is X, the others are '0' (n = 3). Without X the answer is A'B'C, with X the cell 3 can be taken into the group and the answer is A'C. The X cells which got into a group are painted with the colour of this group like the other cells of it. If there are no target cells at all (for example all the cells are X), the SoP is 0 and the PoS is 1.

**The checking.** For 3700 random maps (n = 2, 3, 4, with '0', '1' and X) we checked two things: the chosen groups cover all the target cells and do not touch the opposite ones, and the number of the groups is the same as the smallest possible number found by the full search.

#The helper buttons
**The numbers of the cells.** In the corner of every cell its number (id) is written with the small letters, the same numbers as in the scheme at the beginning of this file. It helps to check the map by hands and to see which cells are in the group: the number is the index in the array ```cells```.

**All 1 / All 0.** The buttons fill the whole map with '1' or with '0' (the function ```fillCells(value)``` makes the new array ```Array(2 ** n).fill(value)```), the X cells disappear too. The result is cleared like after the click on a cell.

**Random.** The button ```randomizeCells``` gives every cell '0' or '1' with the chance 50/50. X is *never* set by chance, because the don't care cells are the decision of the user. For the test it is useful to press it several times and to check the groups by eyes.

**Swapping the rows and the columns.** The button ```Swap``` changes over the variables of the rows and of the columns: instead of ```CD \ AB``` we get ```AB \ CD```. For n = 3 the map becomes 4 rows and 2 columns, for n = 2 it is just turned over. The numbers of the cells do not change (the first variables are still the higher bits of the id), only the place of the cell on the screen is calculated in another way: ```id = (value of the columns) * 2^secondBits + (value of the rows)``` normally and ```id = (value of the rows) * 2^secondBits + (value of the columns)``` when swapped, where ```secondBits = n - ceil(n / 2)``` is the number of the variables which are *not* the first ones. So the values in the array ```cells``` and the found groups stay the same, and the result is not cleared.
