/**
 * @file messages.ts
 * @description Minimal TypeScript schema map for ROS message types.
 * @author Jordan Humphries
 * @license Unlicense <http://unlicense.org/>
 */

export const RosMessages = {
    datatypes: new Map([
      [
        "std_msgs/String",
        {
          definitions: [
            {
              type: "string",
              isArray: false,
              name: "data",
              isComplex: false,
            },
          ],
        },
      ],
    ]),
  };
  
  export type StringMessage = {
    /** Message payload */
    data: string;
  };
  