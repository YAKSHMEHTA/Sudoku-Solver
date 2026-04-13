#include <stdio.h>

int board[9][9] = {
    {5,3,0,0,7,0,0,0,0},
        {6,0,0,1,9,5,0,0,0},
            {0,9,8,0,0,0,0,6,0},
                {8,0,0,0,6,0,0,0,3},
                    {4,0,0,8,0,3,0,0,1},
                        {7,0,0,0,2,0,0,0,6},
                            {0,6,0,0,0,0,2,8,0},
                                {0,0,0,4,1,9,0,0,5},
                                    {0,0,0,0,8,0,0,7,9}
                                    };

                                    void print() {
                                        for (int i = 0; i < 9; i++) {
                                                for (int j = 0; j < 9; j++)
                                                            printf("%d ", board[i][j]);
                                                                    printf("\n");
                                                                        }
                                                                        }

                                                                        int safe(int row, int col, int num) {
                                                                            for (int i = 0; i < 9; i++)
                                                                                    if (board[row][i] == num || board[i][col] == num)
                                                                                                return 0;

                                                                                                    int r = row - row % 3, c = col - col % 3;
                                                                                                        for (int i = 0; i < 3; i++)
                                                                                                                for (int j = 0; j < 3; j++)
                                                                                                                            if (board[r+i][c+j] == num)
                                                                                                                                            return 0;

                                                                                                                                                return 1;
                                                                                                                                                }

                                                                                                                                                int solve() {
                                                                                                                                                    for (int i = 0; i < 9; i++)
                                                                                                                                                            for (int j = 0; j < 9; j++)
                                                                                                                                                                        if (board[i][j] == 0) {
                                                                                                                                                                                        for (int num = 1; num <= 9; num++)
                                                                                                                                                                                                            if (safe(i, j, num)) {
                                                                                                                                                                                                                                    board[i][j] = num;
                                                                                                                                                                                                                                                            if (solve()) return 1;
                                                                                                                                                                                                                                                                                    board[i][j] = 0;
                                                                                                                                                                                                                                                                                                        }
                                                                                                                                                                                                                                                                                                                        return 0;
                                                                                                                                                                                                                                                                                                                                    }
                                                                                                                                                                                                                                                                                                                                        return 1;
                                                                                                                                                                                                                                                                                                                                        }

                                                                                                                                                                                                                                                                                                                                        int main() {

                                                                                                                                                                                                                                                                                                                                            printf("Given Sudoku:\n");
                                                                                                                                                                                                                                                                                                                                                print();

                                                                                                                                                                                                                                                                                                                                                    if (solve()) {
                                                                                                                                                                                                                                                                                                                                                            printf("\nSolved Sudoku:\n");
                                                                                                                                                                                                                                                                                                                                                                    print();
                                                                                                                                                                                                                                                                                                                                                                        } else {
                                                                                                                                                                                                                                                                                                                                                                                printf("\nNo solution exists!\n");
                                                                                                                                                                                                                                                                                                                                                                                    }

                                                                                                                                                                                                                                                                                                                                                                                        return 0;
                                                                                                                                                                                                                                                                                                                                                                                        }