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

#Simplifying the SoP(canonical form)
