import React from 'react';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { Palette } from '@/constants/theme';

interface IconProps {
  size?: number;
  color?: string;
  mirrored?: boolean;
}

export function BackArrowIcon({ size = 24, color = Palette.textPrimary, mirrored = false }: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24.1846 24.1846"
      fill="none"
      style={mirrored ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path
        d="M20.9772 12C20.9772 12.1984 20.8984 12.3887 20.7581 12.529C20.6178 12.6693 20.4275 12.7481 20.2291 12.7481H5.57712L11.0334 18.2034C11.1029 18.2729 11.158 18.3554 11.1957 18.4463C11.2333 18.5371 11.2526 18.6344 11.2526 18.7327C11.2526 18.831 11.2333 18.9283 11.1957 19.0191C11.158 19.1099 11.1029 19.1925 11.0334 19.262C10.9639 19.3315 10.8814 19.3866 10.7906 19.4242C10.6998 19.4618 10.6024 19.4812 10.5041 19.4812C10.4058 19.4812 10.3085 19.4618 10.2177 19.4242C10.1269 19.3866 10.0444 19.3315 9.97488 19.262L3.24218 12.5293C3.17263 12.4598 3.11745 12.3773 3.0798 12.2865C3.04216 12.1957 3.02278 12.0983 3.02278 12C3.02278 11.9017 3.04216 11.8043 3.0798 11.7135C3.11745 11.6227 3.17263 11.5402 3.24218 11.4707L9.97488 4.73804C10.1152 4.59767 10.3056 4.51881 10.5041 4.51881C10.7027 4.51881 10.893 4.59767 11.0334 4.73804C11.1738 4.87841 11.2526 5.06879 11.2526 5.26731C11.2526 5.46582 11.1738 5.6562 11.0334 5.79657L5.57712 11.2519H20.2291C20.4275 11.2519 20.6178 11.3307 20.7581 11.471C20.8984 11.6113 20.9772 11.8016 20.9772 12Z"
        fill={color}
      />
    </Svg>
  );
}

export function HeartOutlineIcon({
  size = 24,
  filled = false,
  color = Palette.textPrimary,
}: IconProps & { filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24.1846 24.1846" fill="none">
      <Path
        d="M6.92352 2.92321C4.16252 2.92321 1.92352 5.13921 1.92352 7.87321C1.92352 10.0802 2.79852 15.3182 11.4115 20.6132C11.566 20.7066 11.743 20.7559 11.9235 20.7559C12.104 20.7559 12.2811 20.7066 12.4355 20.6132C21.0495 15.3182 21.9235 10.0802 21.9235 7.87321C21.9235 5.13921 19.6845 2.92321 16.9235 2.92321C14.1625 2.92321 11.9235 5.92321 11.9235 5.92321C11.9235 5.92321 9.68452 2.92321 6.92352 2.92321Z"
        fill={filled ? Palette.primary : 'none'}
        stroke={filled ? Palette.primary : color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HomeSmallIcon({ size = 16, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16.1231 16.1231" fill="none">
      <Path
        d="M2.01538 6.71779L8.06153 2.01522L14.1077 6.71779M3.35897 6.04599V14.1075H12.7641V6.04599M6.71795 14.1075V9.40497H9.40512V14.1075"
        stroke={color}
        strokeWidth={1.00769}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function KeypadIcon({ size = 24, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24.1846 24.1846" fill="none">
      <Path
        d="M7.05432 2.01535H17.1312C18.2443 2.01535 19.1466 2.91767 19.1466 4.03074V20.1538C19.1466 21.2669 18.2443 22.1692 17.1312 22.1692H7.05432C5.94126 22.1692 5.03894 21.2669 5.03894 20.1538V4.03074C5.03894 2.91767 5.94126 2.01535 7.05432 2.01535Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9.0697 6.04612H15.1159M9.0697 10.0769H9.07978M15.1159 10.0769H15.1259M9.0697 14.1077H9.07978M15.1159 14.1077H15.1259M12.0928 18.1384H12.1029"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PowerLgIcon({ size = 24, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24.1846 24.1846" fill="none">
      <Path
        d="M13.1002 2.01515L4.031 14.1075H11.0848L10.0772 22.169L20.1541 10.0767H13.1002L14.1079 2.01515H13.1002Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function DeskIcon({ size = 24, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24.1846 24.1846" fill="none">
      <Path
        d="M5.03894 3.02338H19.1466C20.2597 3.02338 21.162 3.92569 21.162 5.03876V13.1003C21.162 14.2134 20.2597 15.1157 19.1466 15.1157H5.03894C3.92588 15.1157 3.02356 14.2134 3.02356 13.1003V5.03876C3.02356 3.92569 3.92588 3.02338 5.03894 3.02338Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8.06201 21.1616H16.1236M12.0928 15.1154V21.1616M7.05432 10.077H11.0851"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function WifiIcon({ size = 21, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 21.1615 21.1615" fill="none">
      <Path
        d="M1.76351 7.75964C4.26569 5.7563 7.37548 4.66476 10.5808 4.66476C13.7862 4.66476 16.896 5.7563 19.3981 7.75964M4.40871 10.5812C6.1462 9.14782 8.3284 8.36387 10.5808 8.36387C12.8332 8.36387 15.0154 9.14782 16.7529 10.5812M7.49476 13.6672C8.36351 12.9506 9.45461 12.5586 10.5808 12.5586C11.707 12.5586 12.7981 12.9506 13.6669 13.6672M10.5808 16.7533H10.5896"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function WasherIcon({ size = 21, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 21.1615 21.1615" fill="none">
      <Path
        d="M4.4091 1.76386H16.7533C17.7273 1.76386 18.5168 2.55339 18.5168 3.52732V17.635C18.5168 18.6089 17.7273 19.3985 16.7533 19.3985H4.4091C3.43517 19.3985 2.64564 18.6089 2.64564 17.635V3.52732C2.64564 2.55339 3.43517 1.76386 4.4091 1.76386Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M6.17219 5.2909H6.18101M9.69912 5.2909H9.70793"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M14.9895 12.3445C14.9895 14.7793 13.0157 16.7531 10.5808 16.7531C8.14602 16.7531 6.17219 14.7793 6.17219 12.3445C6.17219 9.90963 8.14602 7.93581 10.5808 7.93581C13.0157 7.93581 14.9895 9.90963 14.9895 12.3445Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M6.17219 12.3444C8.81739 9.69924 12.3443 14.9896 14.9895 12.3444"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ShieldIcon({ size = 21, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 21.1615 21.1615" fill="none">
      <Path
        d="M10.5812 2.64507L2.64564 6.17199V10.5806C2.64564 14.9893 10.5812 19.3979 10.5812 19.3979C10.5812 19.3979 18.5168 14.9893 18.5168 10.5806V6.17199L10.5812 2.64507Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7.05432 10.5806L9.69951 13.2258L14.1082 7.93538"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function KitchenIcon({ size = 21, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 21.1615 21.1615" fill="none">
      <Path
        d="M3.52703 2.64546V7.05412C3.52703 7.75567 3.80572 8.42848 4.30179 8.92455C4.79786 9.42062 5.47067 9.69931 6.17222 9.69931C6.87377 9.69931 7.54658 9.42062 8.04265 8.92455C8.53872 8.42848 8.81741 7.75567 8.81741 7.05412V2.64546M6.17222 2.64546V19.3983M17.6347 19.3983V2.64546C14.1078 4.40893 13.2261 8.81758 17.6347 10.581"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function WaterIcon({ size = 21, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 21.1615 21.1615" fill="none">
      <Path
        d="M10.5808 2.6455C8.81732 6.17242 4.40867 9.69934 4.40867 13.2263C4.40867 14.8632 5.05894 16.4331 6.21644 17.5906C7.37393 18.7481 8.94383 19.3984 10.5808 19.3984C12.2177 19.3984 13.7876 18.7481 14.9451 17.5906C16.1026 16.4331 16.7529 14.8632 16.7529 13.2263C16.7529 9.69934 12.3442 6.17242 10.5808 2.6455Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ParkingIcon({ size = 21, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 21.1615 21.1615" fill="none">
      <Path
        d="M4.40885 2.64504H16.7531C17.727 2.64504 18.5165 3.43456 18.5165 4.4085V16.7527C18.5165 17.7267 17.727 18.5162 16.7531 18.5162H4.40885C3.43492 18.5162 2.64539 17.7267 2.64539 16.7527V4.4085C2.64539 3.43456 3.43492 2.64504 4.40885 2.64504Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7.93571 14.9894V6.17208H11.4626C12.1642 6.17208 12.837 6.45077 13.3331 6.94684C13.8291 7.44291 14.1078 8.11572 14.1078 8.81727C14.1078 9.51882 13.8291 10.1916 13.3331 10.6877C12.837 11.1838 12.1642 11.4625 11.4626 11.4625H7.93571"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ClockIcon({ size = 22, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22.1692 22.1692" fill="none">
      <Path
        d="M19.3984 11.0848C19.3984 15.6762 15.6763 19.3983 11.0849 19.3983C6.49351 19.3983 2.77145 15.6762 2.77145 11.0848C2.77145 6.4934 6.49351 2.77133 11.0849 2.77133C15.6763 2.77133 19.3984 6.4934 19.3984 11.0848Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M11.0851 6.46628V11.0849L13.8562 12.9323"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function PlaneIcon({ size = 16, color = Palette.textSecondary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"
        fill={color}
      />
    </Svg>
  );
}

export function LogoutIcon({ size = 22, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22.1692 22.1692" fill="none">
      <Path
        d="M8.31376 19.398H4.61889C4.12892 19.398 3.65901 19.2034 3.31255 18.8569C2.96609 18.5105 2.77145 18.0406 2.77145 17.5506V4.61855C2.77145 4.12858 2.96609 3.65868 3.31255 3.31222C3.65901 2.96576 4.12892 2.77112 4.61889 2.77112H8.31376M8.31376 11.0846H20.3221M16.6272 14.7794L20.3221 11.0846L16.6272 7.38971"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function NoSmokingIcon({ size = 22, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22.1692 22.1692" fill="none">
      <Path
        d="M2.77145 2.77139L19.3984 19.3983M8.31376 12.9323H2.77145V16.6272H5.5426M12.0086 12.9323H16.6272V16.6272H12.0086M19.3984 12.9323V16.6272M16.6272 7.38998C14.7798 6.46626 16.6272 4.61882 14.7798 2.77139M19.3984 7.38998C17.5509 6.46626 19.3984 4.61882 17.5509 2.77139"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IdCardIcon({ size = 22, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22.1692 22.1692" fill="none">
      <Path
        d="M3.69515 4.61913H18.4746C19.4949 4.61913 20.3221 5.44626 20.3221 6.46657V15.7037C20.3221 16.7241 19.4949 17.5512 18.4746 17.5512H3.69515C2.67484 17.5512 1.84771 16.7241 1.84771 15.7037V6.46657C1.84771 5.44626 2.67484 4.61913 3.69515 4.61913Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M9.23753 9.23729C9.23753 10.2576 8.41041 11.0847 7.3901 11.0847C6.36979 11.0847 5.54266 10.2576 5.54266 9.23729C5.54266 8.21698 6.36979 7.38985 7.3901 7.38985C8.41041 7.38985 9.23753 8.21698 9.23753 9.23729Z"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M4.61893 14.7796C4.61893 14.0447 4.91089 13.3398 5.43058 12.8201C5.95027 12.3004 6.65512 12.0085 7.39008 12.0085C8.12503 12.0085 8.82989 12.3004 9.34958 12.8201C9.86927 13.3398 10.1612 14.0447 10.1612 14.7796M12.9324 8.31359H17.551M12.9324 12.0085H17.551"
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function StarIcon({
  size = 18,
  color = Palette.primary,
  filled = false,
}: IconProps & { filled?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18.1385 18.1385" fill="none">
      <Path
        d="M9.0688 2.26752L11.185 6.5754L15.8707 7.2556L12.4698 10.581L13.3011 15.2668L9.0688 12.9994L4.83649 15.2668L5.66783 10.581L2.26687 7.2556L6.95264 6.5754L9.0688 2.26752Z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.51154}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CloseCircleIcon({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <Rect width="40" height="40" rx="20" fill={Palette.surfaceSubtle} />
      <Path
        d="M27 27L13 13.001M27 13L13 26.999"
        stroke={Palette.textPrimary}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CityViewIcon({ size = 21, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 21.1616 21.1616" fill="none">
      <Path
        d="M18.5167 1.3226H10.5811C10.2303 1.3226 9.89387 1.46195 9.64583 1.70998C9.3978 1.95802 9.25845 2.29443 9.25845 2.6452V9.25821H2.64545C2.29467 9.25821 1.95826 9.39755 1.71023 9.64559C1.46219 9.89363 1.32285 10.23 1.32285 10.5808V19.839H19.8393V2.6452C19.8393 2.29443 19.6999 1.95802 19.4519 1.70998C19.2038 1.46195 18.8674 1.3226 18.5167 1.3226ZM5.95195 18.5164V13.8873H8.59715V18.5164H5.95195ZM18.5167 18.5164H9.91975V13.226C9.91975 13.0506 9.85008 12.8824 9.72606 12.7584C9.60205 12.6344 9.43384 12.5647 9.25845 12.5647H5.29065C5.11526 12.5647 4.94706 12.6344 4.82304 12.7584C4.69902 12.8824 4.62935 13.0506 4.62935 13.226V18.5164H2.64545V10.5808H10.5811V2.6452H18.5167V18.5164Z"
        fill={color}
      />
      <Path
        d="M11.9037 5.29041H13.2263V6.61301H11.9037V5.29041ZM15.8715 5.29041H17.1941V6.61301H15.8715V5.29041ZM11.9037 9.25821H13.2263V10.5808H11.9037V9.25821ZM15.8715 9.25821H17.1941V10.5808H15.8715V9.25821ZM11.9037 13.226H13.2263V14.5486H11.9037V13.226ZM15.8715 13.226H17.1941V14.5486H15.8715V13.226ZM1.32285 6.61301H4.62935V7.93561H1.32285V6.61301ZM6.61325 1.3226H7.93585V4.6291H6.61325V1.3226ZM2.64545 3.58028L3.58053 2.6452L5.95195 5.01597L5.01621 5.95171L2.64545 3.58028Z"
        fill={color}
      />
    </Svg>
  );
}

export function EssentialsIcon({ size = 20, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 19 20.1617" fill="none">
      <Path
        d="M4.00901 20.1605C3.67787 20.1605 3.39864 20.0469 3.17132 19.8196C2.94322 19.5923 2.82917 19.313 2.82917 18.9819V13.9086C2.82917 12.4534 3.0734 11.0179 3.56185 9.60213C4.05031 8.18789 4.82782 6.78938 5.8944 5.40661L5.00952 5.49746C4.4133 5.50218 3.88591 5.29177 3.42735 4.86624C2.968 4.4415 2.73832 3.9263 2.73832 3.32065V2.15142C2.73832 1.50959 3.00654 0.978658 3.54297 0.558634C4.07862 0.139396 4.66068 -0.0438725 5.28914 0.0088272L14.9273 0.927925C15.1711 0.951522 15.3638 1.04984 15.5054 1.22289C15.647 1.39593 15.7174 1.60004 15.7166 1.83522V3.68876C15.7166 3.92315 15.636 4.13081 15.4747 4.31171C15.3135 4.49262 15.1157 4.59488 14.8813 4.61847L13.9563 4.71522C14.2009 5.57257 14.5116 6.34694 14.8883 7.03833C15.2651 7.72972 15.7229 8.26497 16.2617 8.6441L15.6718 9.66584C14.9465 9.1766 14.3519 8.49819 13.8878 7.63061C13.4238 6.76382 13.0619 5.8227 12.8024 4.80725L9.9625 5.08451C10.0592 6.15817 10.344 7.23065 10.8167 8.30194C11.2894 9.37324 11.8577 10.4556 12.5216 11.5489C12.8456 12.0877 13.0808 12.652 13.2271 13.2419C13.3742 13.8319 13.4478 14.4277 13.4478 15.0294V18.9819C13.4478 19.313 13.3337 19.5923 13.1056 19.8196C12.8783 20.0477 12.5991 20.1617 12.2679 20.1617L4.00901 20.1605ZM3.91816 2.30952V3.2298C3.91816 3.58375 4.04598 3.86927 4.30161 4.08636C4.55724 4.30346 4.86204 4.39194 5.21599 4.35183L14.5367 3.46695V2.07355L5.21599 1.18867C4.86204 1.14934 4.55724 1.23783 4.30161 1.45413C4.04598 1.67044 3.91816 1.95557 3.91816 2.30952ZM4.00901 18.9807H12.2679V15.0282C12.2679 14.4871 12.2077 13.9821 12.0874 13.5133C11.9671 13.0445 11.7716 12.584 11.501 12.1317C10.6798 10.7521 10.0467 9.52741 9.60147 8.45768C9.15706 7.38717 8.88412 6.30368 8.78266 5.20722L7.3987 5.33228L6.42769 6.65252C5.65686 7.70966 5.06064 8.85883 4.63905 10.1C4.21902 11.3412 4.00901 12.6107 4.00901 13.9086V18.9807Z"
        fill={color}
      />
    </Svg>
  );
}

export function TvIcon({ size = 22, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 22 22" fill="none">
      <Path
        d="M19.8 7.15C19.8 6.85826 19.6841 6.57847 19.4778 6.37218C19.2715 6.16589 18.9917 6.05 18.7 6.05H3.3C3.00826 6.05 2.72847 6.16589 2.52218 6.37218C2.31589 6.57847 2.2 6.85826 2.2 7.15V15.4C2.2 15.6917 2.31589 15.9715 2.52218 16.1778C2.72847 16.3841 3.00826 16.5 3.3 16.5H18.7C18.9917 16.5 19.2715 16.3841 19.4778 16.1778C19.6841 15.9715 19.8 15.6917 19.8 15.4V7.15ZM20.9 15.4C20.9 15.9835 20.6682 16.5431 20.2556 16.9556C19.8431 17.3682 19.2835 17.6 18.7 17.6H3.3C2.71652 17.6 2.15695 17.3682 1.74437 16.9556C1.33179 16.5431 1.1 15.9835 1.1 15.4V7.15C1.1 6.56652 1.33179 6.00694 1.74437 5.59436C2.15695 5.18178 2.71652 4.95 3.3 4.95H18.7C19.2835 4.95 19.8431 5.18178 20.2556 5.59436C20.6682 6.00694 20.9 6.56652 20.9 7.15V15.4Z"
        fill={color}
      />
      <Path
        d="M13.882 1.29253C13.9768 1.18167 14.1118 1.11301 14.2572 1.10167C14.4027 1.09032 14.5467 1.13721 14.6575 1.23203C14.7684 1.32684 14.837 1.46181 14.8484 1.60725C14.8597 1.75268 14.8128 1.89667 14.718 2.00753L11.418 5.85753C11.3664 5.91791 11.3023 5.96638 11.2301 5.99962C11.158 6.03286 11.0795 6.05007 11 6.05007C10.9206 6.05007 10.8421 6.03286 10.7699 5.99962C10.6978 5.96638 10.6337 5.91791 10.582 5.85753L7.28203 2.00753C7.18721 1.89667 7.14032 1.75268 7.15167 1.60725C7.16301 1.46181 7.23167 1.32684 7.34253 1.23203C7.45339 1.13721 7.59737 1.09032 7.74281 1.10167C7.88824 1.11301 8.02321 1.18167 8.11803 1.29253L11 4.65303L13.882 1.29253ZM14.3 18.7C14.4459 18.7 14.5858 18.758 14.6889 18.8611C14.7921 18.9643 14.85 19.1042 14.85 19.25C14.85 19.3959 14.7921 19.5358 14.6889 19.6389C14.5858 19.7421 14.4459 19.8 14.3 19.8H7.70003C7.55416 19.8 7.41427 19.7421 7.31112 19.6389C7.20798 19.5358 7.15003 19.3959 7.15003 19.25C7.15003 19.1042 7.20798 18.9643 7.31112 18.8611C7.41427 18.758 7.55416 18.7 7.70003 18.7H14.3Z"
        fill={color}
      />
    </Svg>
  );
}

export function IronIcon({ size = 21, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={(size * 13.894) / 21.013} viewBox="0 0 21.013 13.894" fill="none">
      <Path
        d="M17.28 0L21.013 13.894H0L3.333 8.507C3.333 8.507 4.314 7.12 4.96 6.747C5.976 6.16 7.12 6.16 7.12 6.16H17.307L15.894 1.36H5.12V0H17.28ZM7.124 7.76L7.044 7.765C6.92909 7.77472 6.81465 7.7894 6.701 7.809C6.38206 7.8618 6.07375 7.96581 5.788 8.117L5.76 8.133C5.781 8.121 5.716 8.16 5.564 8.312C5.41449 8.46408 5.27201 8.62291 5.137 8.788C4.97321 8.98557 4.81579 9.18834 4.665 9.396L2.872 12.294H18.926L17.708 7.76H7.124Z"
        fill={color}
      />
      <Circle cx="11.57" cy="10.1" r="1.05" fill={color} />
    </Svg>
  );
}

export function BedLinenIcon({ size = 20, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 19.5 19.5" fill="none">
      <Path
        d="M4.75 10.75H14.75C15.8109 10.75 16.8283 11.1714 17.5784 11.9216C18.3286 12.6717 18.75 13.6891 18.75 14.75M18.75 14.75C18.75 15.8109 18.3286 16.8283 17.5784 17.5784C16.8283 18.3286 15.8109 18.75 14.75 18.75H4.75C3.68913 18.75 2.67172 18.3286 1.92157 17.5784C1.17143 16.8283 0.75 15.8109 0.75 14.75V4.75C0.75 3.68913 1.17143 2.67172 1.92157 1.92157C2.67172 1.17143 3.68913 0.75 4.75 0.75H14.75C15.8109 0.75 16.8283 1.17143 17.5784 1.92157C18.3286 2.67172 18.75 3.68913 18.75 4.75V14.75Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M14.75 14.75H4.75C3.68913 14.75 2.67172 14.3286 1.92157 13.5784C1.17143 12.8283 0.75 11.8109 0.75 10.75"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HangersIcon({ size = 20, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={(size * 18) / 19.9972} viewBox="0 0 19.9972 18" fill="none">
      <Path
        d="M10.9986 8.551V7.873C11.8568 7.65053 12.6169 7.14959 13.1598 6.44869C13.7027 5.7478 13.9977 4.88657 13.9986 4C13.9986 1.794 12.2046 0 9.99856 0C7.79256 0 5.99856 1.794 5.99856 4H7.99856C7.99856 2.897 8.89556 2 9.99856 2C11.1016 2 11.9986 2.897 11.9986 4C11.9986 5.103 11.1016 6 9.99856 6C9.73334 6 9.47899 6.10536 9.29145 6.29289C9.10391 6.48043 8.99856 6.73478 8.99856 7V8.551L0.333557 16.253C0.182637 16.388 0.0762207 16.5657 0.0283593 16.7624C-0.0195021 16.9592 -0.00655725 17.1659 0.0654846 17.3551C0.137527 17.5444 0.265277 17.7073 0.431867 17.8225C0.598457 17.9376 0.796051 17.9995 0.998557 18H18.9986C19.2012 17.9995 19.3989 17.9376 19.5656 17.8223C19.7323 17.707 19.86 17.5439 19.932 17.3545C20.004 17.165 20.0167 16.9582 19.9686 16.7614C19.9205 16.5645 19.8138 16.3869 19.6626 16.252L10.9986 8.551ZM3.62856 16L9.99856 10.338L16.3686 16H3.62856Z"
        fill={color}
      />
    </Svg>
  );
}

export function DoorLockIcon({ size = 21, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={(size * 21.5) / 19.5} viewBox="0 0 19.5 21.5" fill="none">
      <Path
        d="M0.75 20.75H18.75M1.75 20.75V4.75C1.75 1.44 2.54 0.75 6.321 0.75H13.179C16.96 0.75 17.75 1.44 17.75 4.75V20.75"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M11.67 10.51V8.603C11.67 7.581 10.81 6.753 9.75 6.753C8.69 6.753 7.83 7.581 7.83 8.603V10.508M12.75 12.834C12.75 14.445 11.396 15.754 9.75 15.754C8.104 15.754 6.75 14.445 6.75 12.834C6.75 11.124 8.104 9.824 9.75 9.824C11.396 9.824 12.75 11.124 12.75 12.834Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CctvIcon({ size = 24, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8.00034 14.0016L7.64334 15.7856C7.33534 17.3256 7.18134 18.0956 6.62834 18.5486C6.07534 19.0016 5.29134 19.0016 3.72134 19.0016H2.00034M2.00034 17.0016V21.0016M16.9513 11.5096L21.2033 11.5426C21.328 11.544 21.4506 11.5745 21.5613 11.6316C21.752 11.7316 21.8957 11.9027 21.9614 12.1077C22.0271 12.3128 22.0095 12.5355 21.9123 12.7276L19.4863 17.5566C19.4255 17.6801 19.3337 17.7858 19.2199 17.8633C19.1062 17.9408 18.9743 17.9876 18.8371 17.9991C18.6999 18.0105 18.5621 17.9863 18.437 17.9288C18.3119 17.8712 18.2039 17.7823 18.1233 17.6706L15.5993 14.2016M13.0183 10.4666L12.9623 10.5786M15.1493 15.0986L17.4033 10.6126C17.6425 10.1374 17.6855 9.5873 17.5232 9.08067C17.3609 8.57404 17.0061 8.15138 16.5353 7.90363L7.68534 3.33163C7.33619 3.15206 6.9548 3.04375 6.56338 3.013C6.17196 2.98225 5.77833 3.02968 5.40542 3.15252C5.03251 3.27537 4.68776 3.47118 4.39125 3.72855C4.09475 3.98592 3.85241 4.2997 3.67834 4.65163L2.32534 7.34363C1.57834 8.83063 2.16134 10.6496 3.62734 11.4076L12.4763 15.9796C13.4533 16.4846 14.6493 16.0896 15.1483 15.0996M13.0733 10.3556C13.1323 10.3864 13.1767 10.4391 13.1971 10.5023C13.2175 10.5655 13.2122 10.6343 13.1823 10.6936C13.1678 10.7229 13.1476 10.7491 13.1229 10.7705C13.0981 10.7919 13.0694 10.8082 13.0383 10.8185C13.0073 10.8287 12.9745 10.8327 12.9419 10.8301C12.9092 10.8276 12.8775 10.8186 12.8483 10.8036C12.7896 10.7727 12.7453 10.72 12.725 10.6568C12.7046 10.5937 12.7097 10.525 12.7393 10.4656C12.7539 10.4363 12.7741 10.4102 12.7988 10.3888C12.8235 10.3673 12.8523 10.351 12.8833 10.3408C12.9144 10.3306 12.9472 10.3266 12.9798 10.3292C13.0124 10.3317 13.0442 10.3407 13.0733 10.3556Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function FridgeIcon({ size = 20, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path
        d="M14.6875 0.625H5.3125C4.81539 0.625558 4.3388 0.823282 3.98729 1.17479C3.63578 1.5263 3.43806 2.00289 3.4375 2.5V18.125C3.43787 18.4564 3.56969 18.7741 3.80403 19.0085C4.03837 19.2428 4.35609 19.3746 4.6875 19.375H15.3125C15.6439 19.3746 15.9616 19.2428 16.196 19.0085C16.4303 18.7741 16.5621 18.4564 16.5625 18.125V2.5C16.5619 2.00289 16.3642 1.5263 16.0127 1.17479C15.6612 0.823282 15.1846 0.625558 14.6875 0.625ZM15.3125 18.125H4.6875V9.375H15.3125V18.125ZM15.3125 8.125H4.6875V2.5C4.68771 2.3343 4.75362 2.17545 4.87079 2.05829C4.98795 1.94112 5.1468 1.87521 5.3125 1.875H14.6875C14.8532 1.87521 15.012 1.94112 15.1292 2.05829C15.2464 2.17545 15.3123 2.3343 15.3125 2.5V8.125Z"
        fill={color}
      />
      <Path
        d="M5.625 10.9375H6.875V14.6875H5.625V10.9375ZM5.625 4.0625H6.875V6.5625H5.625V4.0625Z"
        fill={color}
      />
    </Svg>
  );
}

export function MiniFridgeIcon({ size = 18, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 17.8667 17.8667" fill="none">
      <Path
        d="M3.1 15.6H2.26667C1.34617 15.6 0.6 14.8538 0.6 13.9333V7.26667M3.1 15.6H3.93333M3.1 15.6V17.2667M0.6 7.26667V2.26667C0.6 1.34617 1.34617 0.6 2.26667 0.6H15.6C16.5205 0.6 17.2667 1.34617 17.2667 2.26667V7.26667M0.6 7.26667H17.2667M17.2667 7.26667V13.9333C17.2667 14.8538 16.5205 15.6 15.6 15.6H14.7667M14.7667 15.6H13.9333M14.7667 15.6V17.2667M13.9333 15.6H10.6M13.9333 15.6V13.9333C13.9333 13.0128 13.1872 12.2667 12.2667 12.2667M10.6 15.6H7.26667M10.6 15.6V13.9333C10.6 13.0128 11.3462 12.2667 12.2667 12.2667M7.26667 15.6H3.93333M7.26667 15.6V13.9333C7.26667 13.0128 6.5205 12.2667 5.6 12.2667M3.93333 15.6V13.9333C3.93333 13.0128 4.6795 12.2667 5.6 12.2667M5.6 12.2667V10.6M12.2667 12.2667V10.6"
        stroke={color}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="3.93" cy="3.93" r="0.83" fill={Palette.textPrimary} />
    </Svg>
  );
}

export function CoffeeIcon({ size = 20, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path
        d="M13.6517 9.16667H12.5H7.18167C6.56225 9.16667 6.15933 9.81858 6.43633 10.3727L7.5 12.5M13.6517 9.16667C14.2711 9.16667 14.674 9.81858 14.397 10.3727L13.3333 12.5M13.6517 9.16667H15C16.3807 9.16667 17.5 10.2859 17.5 11.6667V12.5M13.3333 12.5H7.5M13.3333 12.5L14.6667 15L14.8529 15.4657C14.9501 15.7086 15 15.9678 15 16.2293C15 17.0081 14.56 17.72 13.8634 18.0682L13.794 18.103C13.4911 18.2545 13.157 18.3333 12.8183 18.3333M7.5 12.5L6.16667 15L5.98039 15.4657C5.88324 15.7086 5.83333 15.9678 5.83333 16.2293C5.83333 17.0081 6.27333 17.72 6.96989 18.0682L7.03934 18.103C7.34228 18.2545 7.67633 18.3333 8.01502 18.3333M8.01502 18.3333H12.8183M8.01502 18.3333H3.33333C2.87308 18.3333 2.5 17.9602 2.5 17.5V5M12.8183 18.3333H16.6667M2.5 5V2.5C2.5 2.03975 2.87308 1.66667 3.33333 1.66667H15.2558C15.6032 1.66667 15.9142 1.88217 16.0361 2.20742L16.6611 3.87408C16.8654 4.41883 16.4627 5 15.8808 5H2.5Z"
        stroke={color}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function AcOffIcon({ size = 20, color = Palette.primary }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path
        d="M17.833 4.582C17.833 4.38309 17.754 4.19232 17.6133 4.05167C17.4727 3.91102 17.2819 3.832 17.083 3.832H2.917C2.71809 3.832 2.52732 3.91102 2.38667 4.05167C2.24602 4.19232 2.167 4.38309 2.167 4.582V8.749C2.167 9.163 2.502 9.499 2.917 9.499H17.083C17.2819 9.499 17.4727 9.41998 17.6133 9.27933C17.754 9.13868 17.833 8.94791 17.833 8.749V4.582ZM18.833 8.749C18.833 9.21313 18.6486 9.65825 18.3204 9.98644C17.9922 10.3146 17.5471 10.499 17.083 10.499H2.917C2.45287 10.499 2.00775 10.3146 1.67956 9.98644C1.35137 9.65825 1.167 9.21313 1.167 8.749V4.582C1.167 3.616 1.95 2.832 2.917 2.832H17.083C18.05 2.832 18.833 3.616 18.833 4.582V8.749Z"
        fill={color}
      />
      <Path
        d="M18.333 6.999V7.999H1.667V6.999H18.333ZM5.386 11.443C5.44767 11.3286 5.55144 11.2428 5.67532 11.2036C5.79921 11.1644 5.93348 11.175 6.0497 11.2331C6.16591 11.2912 6.25494 11.3923 6.29793 11.5149C6.34092 11.6375 6.33449 11.772 6.28 11.89C5.962 12.526 6.101 12.973 6.308 13.59C6.518 14.223 6.796 15.026 6.28 16.056C6.21998 16.1735 6.11595 16.2625 5.99059 16.3036C5.86522 16.3448 5.72868 16.3347 5.61073 16.2756C5.49277 16.2164 5.40296 16.1131 5.36087 15.9881C5.31877 15.863 5.32781 15.7264 5.386 15.608C5.704 14.972 5.566 14.525 5.359 13.908C5.149 13.275 4.871 12.472 5.386 11.443ZM9.553 11.443C9.61467 11.3286 9.71844 11.2428 9.84233 11.2036C9.96621 11.1644 10.1005 11.175 10.2167 11.2331C10.3329 11.2912 10.4219 11.3923 10.4649 11.5149C10.5079 11.6375 10.5015 11.772 10.447 11.89C10.129 12.526 10.269 12.973 10.474 13.59C10.685 14.223 10.962 15.026 10.447 16.056C10.387 16.1735 10.283 16.2625 10.1576 16.3036C10.0322 16.3448 9.89568 16.3347 9.77773 16.2756C9.65977 16.2164 9.56996 16.1131 9.52787 15.9881C9.48577 15.863 9.49481 15.7264 9.553 15.608C9.871 14.972 9.731 14.525 9.525 13.908C9.315 13.275 9.038 12.472 9.553 11.443ZM13.72 11.443C13.7481 11.3822 13.7881 11.3277 13.8376 11.2826C13.8872 11.2376 13.9453 11.203 14.0085 11.1808C14.0717 11.1587 14.1387 11.1494 14.2055 11.1537C14.2723 11.1579 14.3376 11.1755 14.3975 11.2055C14.4574 11.2354 14.5107 11.2771 14.5542 11.328C14.5976 11.3789 14.6304 11.4381 14.6506 11.5019C14.6708 11.5658 14.678 11.633 14.6717 11.6997C14.6654 11.7663 14.6458 11.8311 14.614 11.89C14.295 12.526 14.435 12.973 14.641 13.591C14.851 14.223 15.129 15.026 14.615 16.056C14.5557 16.1747 14.4517 16.265 14.3259 16.307C14.2001 16.349 14.0627 16.3393 13.944 16.28C13.8253 16.2207 13.735 16.1167 13.693 15.9909C13.651 15.8651 13.6607 15.7277 13.72 15.609C14.038 14.972 13.899 14.525 13.693 13.907C13.482 13.275 13.205 12.472 13.72 11.443Z"
        fill={color}
      />
      <Line x1="1" y1="1" x2="19" y2="19" stroke={color} strokeWidth={1.3} strokeLinecap="round" />
    </Svg>
  );
}

export type AddedAmenityIconName =
  | 'Towels'
  | 'Hair dryer'
  | 'Air conditioning'
  | 'Microwave'
  | 'Cooking basics'
  | 'Dishes & cutlery'
  | 'Private entrance'
  | 'Luggage storage'
  | 'Balcony'
  | 'Outdoor security cameras'
  | 'Smoke alarm'
  | 'First aid kit'
  | 'Fire extinguisher'
  | 'Carbon monoxide alarm';

export function AddedAmenityIcon({
  name,
  size = 22,
  color = Palette.primary,
}: IconProps & { name: AddedAmenityIconName }) {
  const outline = {
    stroke: color,
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  let glyph: React.ReactNode;

  switch (name) {
    case 'Towels':
      glyph = (
        <>
          <Rect x="4" y="4" width="16" height="7" rx="2" {...outline} />
          <Path d="M4 8h16M7 11v9h13v-9M7 15h13" {...outline} />
        </>
      );
      break;
    case 'Hair dryer':
      glyph = (
        <>
          <Path d="M3 7h10a4 4 0 0 1 4 4v0a4 4 0 0 1-4 4H3zM17 9h4v4h-4M7 15v5h5l1-5" {...outline} />
          <Path d="M6 10h.01M9 10h.01M12 10h.01" {...outline} />
        </>
      );
      break;
    case 'Air conditioning':
      glyph = (
        <>
          <Rect x="3" y="4" width="18" height="8" rx="2" {...outline} />
          <Path d="M6 9h12M7 15c-1 1-1 2 0 3M12 15c-1 1-1 2 0 3M17 15c-1 1-1 2 0 3" {...outline} />
        </>
      );
      break;
    case 'Microwave':
      glyph = (
        <>
          <Rect x="3" y="5" width="18" height="14" rx="2" {...outline} />
          <Rect x="5.5" y="7.5" width="10" height="9" rx="1" {...outline} />
          <Circle cx="18" cy="9" r=".7" fill={color} />
          <Circle cx="18" cy="13" r=".7" fill={color} />
        </>
      );
      break;
    case 'Cooking basics':
      glyph = (
        <>
          <Path d="M5 10h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM3 12h2M19 12h2M4 8h16M10 5h4M12 5V3" {...outline} />
        </>
      );
      break;
    case 'Dishes & cutlery':
      glyph = (
        <>
          <Circle cx="15" cy="13" r="7" {...outline} />
          <Circle cx="15" cy="13" r="4" {...outline} />
          <Path d="M3 4v7M5 4v7M7 4v7M5 11v9M10 4v16M10 4c2 2 2 5 0 7" {...outline} />
        </>
      );
      break;
    case 'Private entrance':
      glyph = (
        <>
          <Path d="M10 21V4a2 2 0 0 1 2-2h7v19M14 12h-9M8 9l-3 3 3 3" {...outline} />
          <Circle cx="16" cy="12" r=".7" fill={color} />
        </>
      );
      break;
    case 'Luggage storage':
      glyph = (
        <>
          <Rect x="4" y="7" width="16" height="14" rx="2" {...outline} />
          <Path d="M9 7V5a3 3 0 0 1 6 0v2M8 11v6M16 11v6M8 21v1M16 21v1" {...outline} />
        </>
      );
      break;
    case 'Balcony':
      glyph = (
        <>
          <Path d="M4 21V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v17M9 21V7h6v14M4 14h16M4 17h16M7 14v3M12 14v3M17 14v3" {...outline} />
        </>
      );
      break;
    case 'Outdoor security cameras':
      glyph = (
        <>
          <Path d="M4 7h11l5 3v4l-5 3H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM15 8l2-3M8 17l-2 4M4 21h5" {...outline} />
          <Circle cx="7" cy="12" r="1.5" {...outline} />
        </>
      );
      break;
    case 'Smoke alarm':
      glyph = (
        <>
          <Circle cx="12" cy="14" r="7" {...outline} />
          <Circle cx="12" cy="14" r="1" fill={color} />
          <Path d="M8 4c-1-1-1-2 0-3M12 4c-1-1-1-2 0-3M16 4c-1-1-1-2 0-3" {...outline} />
        </>
      );
      break;
    case 'First aid kit':
      glyph = (
        <>
          <Rect x="3" y="7" width="18" height="14" rx="2" {...outline} />
          <Path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M12 10v8M8 14h8" {...outline} />
        </>
      );
      break;
    case 'Fire extinguisher':
      glyph = (
        <>
          <Path d="M9 6V4h5v2M9 6l-2 2v12h10V8l-3-2M14 4h3l3 3M20 7l-2 3M12 3V2" {...outline} />
          <Path d="M10 11h4M12 9v4" {...outline} />
        </>
      );
      break;
    case 'Carbon monoxide alarm':
      glyph = (
        <>
          <Circle cx="12" cy="12" r="9" {...outline} />
          <Path d="M6 8h.01M18 8h.01M6 16h.01M18 16h.01" {...outline} />
          <SvgText
            x="12"
            y="14"
            fill={color}
            fontSize="5.5"
            fontWeight="600"
            textAnchor="middle">
            CO
          </SvgText>
        </>
      );
      break;
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {glyph}
    </Svg>
  );
}

export function ListingAmenityIcon({
  label,
  size = 21,
}: {
  label: string;
  size?: number;
}) {
  const amenity = label.toLowerCase();

  if (amenity.includes('wi-fi') || amenity.includes('wifi')) {
    return <WifiIcon size={size} />;
  }
  if (amenity.includes('support')) return <ClockIcon size={size} />;
  if (amenity.includes('outdoor security')) {
    return <AddedAmenityIcon name="Outdoor security cameras" size={size} />;
  }
  if (amenity.includes('camera') || amenity.includes('cctv')) {
    return <CctvIcon size={size} />;
  }
  if (amenity.includes('smoke alarm')) {
    return <AddedAmenityIcon name="Smoke alarm" size={size} />;
  }
  if (amenity.includes('first aid')) {
    return <AddedAmenityIcon name="First aid kit" size={size} />;
  }
  if (amenity.includes('fire extinguisher')) {
    return <AddedAmenityIcon name="Fire extinguisher" size={size} />;
  }
  if (amenity.includes('carbon monoxide')) {
    return <AddedAmenityIcon name="Carbon monoxide alarm" size={size} />;
  }
  if (amenity.includes('keypad') || amenity.includes('self check-in')) {
    return <KeypadIcon size={size} />;
  }
  if (amenity.includes('private entrance')) {
    return <AddedAmenityIcon name="Private entrance" size={size} />;
  }
  if (amenity.includes('secure') || amenity.includes('security')) {
    return <ShieldIcon size={size} />;
  }
  if (amenity.includes('lock') || amenity.includes('access')) {
    return <DoorLockIcon size={size} />;
  }
  if (amenity.includes('generator') || amenity.includes('power') || amenity.includes('utilities')) {
    return <PowerLgIcon size={size} />;
  }
  if (amenity.includes('water')) return <WaterIcon size={size} />;
  if (amenity.includes('parking')) return <ParkingIcon size={size} />;
  if (amenity.includes('balcony')) {
    return <AddedAmenityIcon name="Balcony" size={size} />;
  }
  if (amenity.includes('garden')) return <HomeSmallIcon size={size} />;
  if (amenity.includes('city view') || amenity.includes('skyline') || amenity.includes('panorama')) {
    return <CityViewIcon size={size} />;
  }
  if (amenity.includes('workspace') || amenity.includes('work desk') || amenity.includes('desk')) {
    return <DeskIcon size={size} />;
  }
  if (amenity.includes('mini fridge')) return <MiniFridgeIcon size={size} />;
  if (amenity.includes('fridge')) return <FridgeIcon size={size} />;
  if (amenity.includes('coffee')) return <CoffeeIcon size={size} />;
  if (amenity.includes('cooking basics')) {
    return <AddedAmenityIcon name="Cooking basics" size={size} />;
  }
  if (amenity.includes('dishes') || amenity.includes('cutlery')) {
    return <AddedAmenityIcon name="Dishes & cutlery" size={size} />;
  }
  if (amenity.includes('kitchen')) return <KitchenIcon size={size} />;
  if (amenity.includes('washing machine') || amenity.includes('washer')) {
    return <WasherIcon size={size} />;
  }
  if (amenity.includes('bed linen') || amenity.includes('bedding') || amenity.includes('linen')) {
    return <BedLinenIcon size={size} />;
  }
  if (amenity.includes('towel')) {
    return <AddedAmenityIcon name="Towels" size={size} />;
  }
  if (amenity.includes('hair dryer')) {
    return <AddedAmenityIcon name="Hair dryer" size={size} />;
  }
  if (amenity.includes('hanger')) return <HangersIcon size={size} />;
  if (amenity.includes('iron')) return <IronIcon size={size} />;
  if (amenity.includes('tv')) return <TvIcon size={size} />;
  if (amenity.includes('air conditioning')) {
    return <AcOffIcon size={size} />;
  }
  if (amenity.includes('microwave')) {
    return <AddedAmenityIcon name="Microwave" size={size} />;
  }
  if (amenity.includes('essential')) return <EssentialsIcon size={size} />;
  if (amenity.includes('luggage')) {
    return <AddedAmenityIcon name="Luggage storage" size={size} />;
  }
  if (amenity.includes('ev charger')) return <PowerLgIcon size={size} />;
  if (amenity.includes('pool')) return <WaterIcon size={size} />;
  if (amenity.includes('gym')) return <StarIcon size={size} />;
  return <HomeSmallIcon size={size} />;
}

export function ChevronForwardIcon({
  size = 18,
  color = Palette.textSecondary,
  mirrored = false,
}: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      style={mirrored ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Path
        d="M7.5 15L12.5 10L7.5 5"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CheckCircleIcon({
  size = 20,
  color = Palette.primary,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Circle cx="10" cy="10" r="9" fill={color} />
      <Path
        d="M6.2 10.2L8.8 12.8L13.8 7.5"
        stroke="#FFFFFF"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CalendarOutlineIcon({
  size = 22,
  color = Palette.primary,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M8 2V5M16 2V5M3.5 9.09H20.5M21 8.5V17C21 20 19.5 22 16 22H8C4.5 22 3 20 3 17V8.5C3 5.5 4.5 3.5 8 3.5H16C19.5 3.5 21 5.5 21 8.5Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
